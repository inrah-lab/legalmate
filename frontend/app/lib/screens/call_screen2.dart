import 'dart:io';
import 'dart:typed_data';
import 'dart:convert';

import 'package:app/provider/message_provider.dart';
import 'package:flutter/material.dart';
import 'package:audioplayers/audioplayers.dart';
import 'package:provider/provider.dart';
import 'package:record/record.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';
import 'package:http_parser/http_parser.dart';

class CallScreen extends StatefulWidget {
  final String number;
  const CallScreen({super.key, required this.number});

  @override
  State<CallScreen> createState() => _CallScreenState();
}

class _CallScreenState extends State<CallScreen> {
  String liveNumber = "";
  String currentStatus = "Calling";

  final AudioPlayer _statusPlayer = AudioPlayer();
  final AudioPlayer _responsePlayer = AudioPlayer();
  final AudioRecorder _recorder = AudioRecorder();

  bool _isRecording = false;
  String? _recordedPath;

  @override
  void initState() {
    super.initState();
    _handleStatusChange();
  }

  /* ================================
     STATUS HANDLER
  ================================ */
  Future<void> _handleStatusChange() async {
    // Stop looping status audio
    await _statusPlayer.stop();

    if (currentStatus == "Calling") {
      await _statusPlayer.setReleaseMode(ReleaseMode.loop);
      await _statusPlayer.play(AssetSource('audio/calling.mp3'));
    }

    if (currentStatus == "Listening") {
      await _startRecording();
    }

    if (currentStatus == "Processing") {
      // Stop recording FIRST
      if (_isRecording) {
        _recordedPath = await _recorder.stop();
        _isRecording = false;
        await Future.delayed(const Duration(milliseconds: 300));
      }

      await _statusPlayer.setReleaseMode(ReleaseMode.loop);
      await _statusPlayer.play(AssetSource('audio/processing.mp3'));

      if (_recordedPath != null) {
        await _sendAudioToServer(_recordedPath!);
      }
    }
  }

  /* ================================
     RECORDING
  ================================ */
  Future<void> _startRecording() async {
    final hasPermission = await _recorder.hasPermission();
    if (!hasPermission) return;

    final dir = await getTemporaryDirectory();
    final path = '${dir.path}/legalmate_record.wav';

    await _recorder.start(
      const RecordConfig(
        encoder: AudioEncoder.wav,
        sampleRate: 16000,
        bitRate: 128000,
      ),
      path: path,
    );

    _isRecording = true;
    _recordedPath = path;
  }

  /* ================================
     SERVER CALL
  ================================ */
  // Future<void> _sendAudioToServer(String path) async {
  //   try {
  //     final uri = Uri.parse('http://10.0.8.95:3000/api/call/process');

  //     final request = http.MultipartRequest('POST', uri);

  //     request.files.add(
  //       await http.MultipartFile.fromPath(
  //         'audio',
  //         path,
  //         contentType: MediaType('audio', 'wav'),
  //       ),
  //     );

  //     final response = await request.send();

  //     if (response.statusCode != 200) {
  //       throw Exception("Server error");
  //     }

  //     final Uint8List mp3Bytes = await response.stream.toBytes();

  //     final dir = await getTemporaryDirectory();
  //     final mp3Path = '${dir.path}/legalmate_response.mp3';

  //     final file = File(mp3Path);
  //     await file.writeAsBytes(mp3Bytes, flush: true);

  //     // IMPORTANT: stop looping sounds before playing response
  //     await _statusPlayer.stop();
  //     await Future.delayed(const Duration(milliseconds: 300));

  //     await _playResponse(mp3Path);

  //     context.read<MessagesProvider>().addMessage(
  //       title: "Legalmate",
  //       subTitle: "Call response",
  //       desc: "AI voice response received",
  //     );

  //     // Return to calling AFTER response finishes
  //     setState(() => currentStatus = "Calling");
  //     await _handleStatusChange();
  //   } catch (e) {
  //     debugPrint("❌ Server audio error: $e");
  //   }
  // }
  Future<void> _sendAudioToServer(String path) async {
    try {
      final uri = Uri.parse('http://10.0.8.95:3000/api/call/process');
      final request = http.MultipartRequest('POST', uri);

      request.files.add(
        await http.MultipartFile.fromPath(
          'audio',
          path,
          contentType: MediaType('audio', 'wav'),
        ),
      );

      final streamedResponse = await request.send();
      final response = await http.Response.fromStream(streamedResponse);

      if (response.statusCode != 200) {
        throw Exception("Server error");
      }

      final data = jsonDecode(response.body);

      final String aiText = data['text'];
      final String audioBase64 = data['audio'];

      // Save MP3
      final bytes = base64Decode(audioBase64);
      final dir = await getTemporaryDirectory();
      final mp3Path = '${dir.path}/ai_response.mp3';

      final file = File(mp3Path);
      await file.writeAsBytes(bytes);

      // Play audio
      await _responsePlayer.stop();
      await _responsePlayer.play(DeviceFileSource(mp3Path));

      // Store text message
      context.read<MessagesProvider>().addMessage(
        title: "Legalmate",
        subTitle: "Voice Response",
        desc: aiText,
      );

      setState(() => currentStatus = "Calling");
      await _handleStatusChange();
    } catch (e) {
      debugPrint("❌ Server error: $e");
    }
  }

  /* ================================
     PLAY AI RESPONSE
  ================================ */
  Future<void> _playResponse(String path) async {
    await _responsePlayer.stop();
    await _responsePlayer.setReleaseMode(ReleaseMode.stop);

    await _responsePlayer.play(DeviceFileSource(path));

    // Wait until playback finishes
    await _responsePlayer.onPlayerComplete.first;
  }

  /* ================================
     KEYPAD
  ================================ */
  void addDigit(String digit) {
    setState(() {
      if (digit == "2") {
        currentStatus = "Listening";
      } else if (digit == "3") {
        currentStatus = "Processing";
      } else {
        currentStatus = "Calling";
      }

      liveNumber += digit;
    });

    _handleStatusChange();
  }

  @override
  void dispose() {
    _statusPlayer.dispose();
    _responsePlayer.dispose();
    _recorder.dispose();
    super.dispose();
  }

  /* ================================
     UI
  ================================ */
  @override
  Widget build(BuildContext context) {
    final keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

    return Scaffold(
      backgroundColor: Colors.black,
      body: SafeArea(
        child: Column(
          children: [
            Text(
              widget.number,
              style: const TextStyle(color: Colors.white, fontSize: 28),
            ),

            if (liveNumber.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Text(
                  liveNumber,
                  style: const TextStyle(
                    color: Colors.greenAccent,
                    fontSize: 22,
                  ),
                ),
              ),

            const SizedBox(height: 8),
            Text(
              "$currentStatus...",
              style: const TextStyle(color: Colors.grey),
            ),

            const Spacer(),

            GridView.builder(
              shrinkWrap: true,
              padding: const EdgeInsets.symmetric(horizontal: 30),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 3,
                mainAxisSpacing: 20,
                crossAxisSpacing: 20,
              ),
              itemCount: keys.length,
              itemBuilder: (_, i) {
                return GestureDetector(
                  onTap: () => addDigit(keys[i]),
                  child: Container(
                    decoration: const BoxDecoration(
                      shape: BoxShape.circle,
                      color: Colors.white12,
                    ),
                    child: Center(
                      child: Text(
                        keys[i],
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 26,
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),

            const SizedBox(height: 30),

            FloatingActionButton(
              backgroundColor: Colors.red,
              child: const Icon(Icons.call_end),
              onPressed: () async {
                await _statusPlayer.stop();
                await _responsePlayer.stop();

                if (_isRecording) {
                  await _recorder.stop();
                }

                Navigator.pop(context);
              },
            ),
          ],
        ),
      ),
    );
  }
}

// import 'dart:io';
// import 'dart:typed_data';

// import 'package:app/provider/message_provider.dart';
// import 'package:flutter/material.dart';
// import 'package:audioplayers/audioplayers.dart';
// import 'package:provider/provider.dart';
// import 'package:record/record.dart';
// import 'package:http/http.dart' as http;
// import 'package:path_provider/path_provider.dart';
// import 'package:http_parser/http_parser.dart';

// class CallScreen extends StatefulWidget {
//   final String number;
//   const CallScreen({super.key, required this.number});

//   @override
//   State<CallScreen> createState() => _CallScreenState();
// }

// class _CallScreenState extends State<CallScreen> {
//   String liveNumber = "";
//   String lastDigit = "";
//   String currentStatus = "Calling";

//   final AudioPlayer _statusPlayer = AudioPlayer();
//   final AudioPlayer _responsePlayer = AudioPlayer();
//   final AudioRecorder _recorder = AudioRecorder();

//   bool _isRecording = false;
//   String? _recordedPath;

//   @override
//   void initState() {
//     super.initState();
//     _handleStatusChange();
//   }

//   /* ================================
//      STATUS HANDLER
//   ================================ */
//   Future<void> _handleStatusChange() async {
//     // Stop all status audio
//     await _statusPlayer.stop();

//     // Stop recording if active
//     if (_isRecording) {
//       _recordedPath = await _recorder.stop();
//       _isRecording = false;
//     }

//     if (currentStatus == "Calling") {
//       await _statusPlayer.setReleaseMode(ReleaseMode.loop);
//       await _statusPlayer.play(AssetSource('audio/calling.mp3'));
//     }

//     if (currentStatus == "Processing") {
//       await _statusPlayer.setReleaseMode(ReleaseMode.loop);
//       await _statusPlayer.play(AssetSource('audio/processing.mp3'));

//       if (_recordedPath != null) {
//         await _sendAudioToServer(_recordedPath!);
//       }
//     }

//     if (currentStatus == "Listening") {
//       await _startRecording();
//     }
//   }

//   /* ================================
//      RECORDING
//   ================================ */
//   Future<void> _startRecording() async {
//     final hasPermission = await _recorder.hasPermission();
//     if (!hasPermission) return;

//     final dir = await getTemporaryDirectory();
//     final path = '${dir.path}/legalmate_record.wav';

//     await _recorder.start(
//       const RecordConfig(
//         encoder: AudioEncoder.wav,
//         sampleRate: 16000,
//         bitRate: 128000,
//       ),
//       path: path,
//     );

//     _isRecording = true;
//     _recordedPath = path;
//   }

//   /* ================================
//      SERVER CALL
//   ================================ */
//   Future<void> _sendAudioToServer(String path) async {
//     try {
//       final uri = Uri.parse('http://10.0.8.95:3000/api/call/process');

//       final request = http.MultipartRequest('POST', uri);

//       request.files.add(
//         await http.MultipartFile.fromPath(
//           'audio',
//           path,
//           contentType: MediaType('audio', 'wav'),
//         ),
//       );

//       final response = await request.send();

//       if (response.statusCode != 200) {
//         throw Exception("Server error");
//       }

//       final Uint8List mp3Bytes = await response.stream.toBytes();

//       final dir = await getTemporaryDirectory();
//       final mp3Path = '${dir.path}/legalmate_response.mp3';

//       final file = File(mp3Path);
//       await file.writeAsBytes(mp3Bytes);

//       await _playResponse(mp3Path);

//       // Add to messages list
//       context.read<MessagesProvider>().addMessage(
//         title: "Legalmate",
//         subTitle: "Call response",
//         desc: "AI voice response received",
//       );

//       // Go back to calling after speaking
//       setState(() => currentStatus = "Calling");
//       await _handleStatusChange();
//     } catch (e) {
//       debugPrint("❌ Server audio error: $e");
//     }
//   }

//   /* ================================
//      PLAY AI RESPONSE
//   ================================ */
//   Future<void> _playResponse(String path) async {
//     await _responsePlayer.stop();
//     await _responsePlayer.play(DeviceFileSource(path));
//   }

//   /* ================================
//      KEYPAD LOGIC
//   ================================ */
//   void addDigit(String digit) {
//     setState(() {
//       lastDigit = digit;

//       if (digit == "2") {
//         currentStatus = "Listening";
//       } else if (digit == "3") {
//         currentStatus = "Processing";
//       } else {
//         currentStatus = "Calling";
//       }

//       liveNumber += digit;
//     });

//     _handleStatusChange();
//   }

//   @override
//   void dispose() {
//     _statusPlayer.dispose();
//     _responsePlayer.dispose();
//     _recorder.dispose();
//     super.dispose();
//   }

//   /* ================================
//      UI
//   ================================ */
//   @override
//   Widget build(BuildContext context) {
//     final keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

//     return Scaffold(
//       backgroundColor: Colors.black,
//       body: SafeArea(
//         child: Column(
//           children: [
//             Text(
//               widget.number,
//               style: const TextStyle(color: Colors.white, fontSize: 28),
//             ),

//             if (liveNumber.isNotEmpty)
//               Padding(
//                 padding: const EdgeInsets.only(top: 8),
//                 child: Text(
//                   liveNumber,
//                   style: const TextStyle(
//                     color: Colors.greenAccent,
//                     fontSize: 22,
//                   ),
//                 ),
//               ),

//             const SizedBox(height: 8),
//             Text(
//               "$currentStatus...",
//               style: const TextStyle(color: Colors.grey),
//             ),

//             const Spacer(),

//             GridView.builder(
//               shrinkWrap: true,
//               padding: const EdgeInsets.symmetric(horizontal: 30),
//               gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
//                 crossAxisCount: 3,
//                 mainAxisSpacing: 20,
//                 crossAxisSpacing: 20,
//               ),
//               itemCount: keys.length,
//               itemBuilder: (_, i) {
//                 return GestureDetector(
//                   onTap: () => addDigit(keys[i]),
//                   child: Container(
//                     decoration: const BoxDecoration(
//                       shape: BoxShape.circle,
//                       color: Colors.white12,
//                     ),
//                     child: Center(
//                       child: Text(
//                         keys[i],
//                         style: const TextStyle(
//                           color: Colors.white,
//                           fontSize: 26,
//                         ),
//                       ),
//                     ),
//                   ),
//                 );
//               },
//             ),

//             const SizedBox(height: 30),

//             FloatingActionButton(
//               backgroundColor: Colors.red,
//               child: const Icon(Icons.call_end),
//               onPressed: () async {
//                 await _statusPlayer.stop();
//                 await _responsePlayer.stop();

//                 if (_isRecording) {
//                   await _recorder.stop();
//                 }

//                 Navigator.pop(context);
//               },
//             ),
//           ],
//         ),
//       ),
//     );
//   }
// }


// import 'package:app/provider/message_provider.dart';
// import 'package:flutter/material.dart';
// import 'package:audioplayers/audioplayers.dart';
// import 'package:provider/provider.dart';
// import 'package:record/record.dart';

// class CallScreen extends StatefulWidget {
//   final String number;
//   const CallScreen({super.key, required this.number});

//   @override
//   State<CallScreen> createState() => _CallScreenState();
// }

// class _CallScreenState extends State<CallScreen> {
//   String liveNumber = "";
//   String lastDigit = "";
//   String currentStatus = "Calling";

//   final AudioPlayer _player = AudioPlayer();
//   final AudioRecorder _recorder = AudioRecorder();

//   bool _isRecording = false;

//   @override
//   void initState() {
//     super.initState();
//     _handleStatusChange();
//   }

//   /// Handles audio + recording based on status
//   Future<void> _handleStatusChange() async {
//     // Stop any playing audio
//     await _player.stop();

//     // Stop recording if active
//     if (_isRecording) {
//       await _recorder.stop();
//       _isRecording = false;
//     }

//     if (currentStatus == "Calling") {
//       await _player.setReleaseMode(ReleaseMode.loop);
//       await _player.play(AssetSource('audio/calling.mp3'));
//     } else if (currentStatus == "Processing") {
//       await _player.setReleaseMode(ReleaseMode.loop);
//       await _player.play(AssetSource('audio/processing.mp3'));
//     } else if (currentStatus == "Listening") {
//       await _startRecording();
//     }
//   }

//   /// Start microphone recording
//   Future<void> _startRecording() async {
//     final hasPermission = await _recorder.hasPermission();
//     if (!hasPermission) return;

//     await _recorder.start(
//       const RecordConfig(
//         encoder: AudioEncoder.wav,
//         sampleRate: 16000,
//         bitRate: 128000,
//       ),
//       path: '/storage/emulated/0/Download/recording_legalmate.wav',
//     );

//     _isRecording = true;
//   }

//   /// Keypad input
//   void addDigit(String digit) {
//     setState(() {
//       lastDigit = digit;

//       if (lastDigit == "2") {
//         currentStatus = "Listening";
//       } else if (lastDigit == "3") {
//         currentStatus = "Processing";
//       } else {
//         currentStatus = "Calling";
//       }

//       liveNumber += digit;
//     });

//     _handleStatusChange();
//   }

//   /// Call when backend response arrives
//   void onServerResponse(BuildContext context, String responseText) {
//     context.read<MessagesProvider>().addMessage(
//       title: "Legalmate",
//       subTitle: "Call response",
//       desc: responseText,
//     );

//     setState(() {
//       currentStatus = "Calling";
//     });

//     _handleStatusChange();
//   }

//   @override
//   void dispose() {
//     _player.dispose();
//     _recorder.dispose();
//     super.dispose();
//   }

//   @override
//   Widget build(BuildContext context) {
//     final keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

//     return Scaffold(
//       backgroundColor: Colors.black,
//       body: SafeArea(
//         child: Column(
//           children: [
//             Text(
//               widget.number,
//               style: const TextStyle(color: Colors.white, fontSize: 28),
//             ),

//             if (liveNumber.isNotEmpty)
//               Padding(
//                 padding: const EdgeInsets.only(top: 8),
//                 child: Text(
//                   liveNumber,
//                   style: const TextStyle(
//                     color: Colors.greenAccent,
//                     fontSize: 22,
//                   ),
//                 ),
//               ),

//             const SizedBox(height: 8),
//             Text(
//               "$currentStatus...",
//               style: const TextStyle(color: Colors.grey),
//             ),

//             const Spacer(),

//             GridView.builder(
//               shrinkWrap: true,
//               padding: const EdgeInsets.symmetric(horizontal: 30),
//               gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
//                 crossAxisCount: 3,
//                 mainAxisSpacing: 20,
//                 crossAxisSpacing: 20,
//               ),
//               itemCount: keys.length,
//               itemBuilder: (_, i) {
//                 return GestureDetector(
//                   onTap: () => addDigit(keys[i]),
//                   child: Container(
//                     decoration: const BoxDecoration(
//                       shape: BoxShape.circle,
//                       color: Colors.white12,
//                     ),
//                     child: Center(
//                       child: Text(
//                         keys[i],
//                         style: const TextStyle(
//                           color: Colors.white,
//                           fontSize: 26,
//                         ),
//                       ),
//                     ),
//                   ),
//                 );
//               },
//             ),

//             const SizedBox(height: 30),

//             FloatingActionButton(
//               backgroundColor: Colors.red,
//               child: const Icon(Icons.call_end),
//               onPressed: () async {
//                 await _player.stop();

//                 if (_isRecording) {
//                   await _recorder.stop();
//                 }

//                 Navigator.pop(context);
//               },
//             ),
//           ],
//         ),
//       ),
//     );
//   }
// }

