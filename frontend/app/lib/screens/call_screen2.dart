import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:audioplayers/audioplayers.dart';
import 'package:record/record.dart';
import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';
import 'package:provider/provider.dart';
import 'package:http_parser/http_parser.dart';

import 'package:app/provider/message_provider.dart';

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
    _updateState();
  }

  /* ===============================
     STATUS HANDLER
  =============================== */
  Future<void> _updateState() async {
    await _statusPlayer.stop();

    if (currentStatus == "Calling") {
      await _statusPlayer.setReleaseMode(ReleaseMode.loop);
      await _statusPlayer.play(AssetSource('audio/calling.mp3'), volume: 1.0);
    }

    if (currentStatus == "Listening") {
      await _startRecording();
    }

    if (currentStatus == "Processing") {
      await _stopRecording();
      await _statusPlayer.setReleaseMode(ReleaseMode.loop);
      await _statusPlayer.play(AssetSource('audio/processing.mp3'));

      if (_recordedPath != null) {
        await _sendAudioToServer(_recordedPath!);
      }
    }
  }

  /* ===============================
     RECORDING
  =============================== */
  Future<void> _startRecording() async {
    final permission = await _recorder.hasPermission();
    if (!permission) return;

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

  Future<void> _stopRecording() async {
    if (_isRecording) {
      await _recorder.stop();
      _isRecording = false;
      await Future.delayed(const Duration(milliseconds: 300));
    }
  }

  /* ===============================
     SERVER CALL
  =============================== */
  Future<void> _sendAudioToServer(String path) async {
    try {
      // final uri = Uri.parse('http://10.0.8.95:3000/api/call/process');
      final uri = Uri.parse('http://192.168.29.67:3000/api/call/process');

      final request = http.MultipartRequest('POST', uri);
      request.files.add(
        await http.MultipartFile.fromPath(
          'audio',
          path,
          contentType: MediaType('audio', 'wav'),
        ),
      );

      final streamed = await request.send();
      final response = await http.Response.fromStream(streamed);

      if (response.statusCode != 200) {
        throw Exception("Server error ${response.statusCode}");
      }

      final data = jsonDecode(response.body);

      final String aiText = data['text'];
      final String aiQuery = data['query'];
      final String audioBase64 = data['audio'];

      final bytes = base64Decode(audioBase64);
      final dir = await getTemporaryDirectory();
      final mp3Path = '${dir.path}/ai_response.mp3';

      final file = File(mp3Path);
      await file.writeAsBytes(bytes, flush: true);

      await _playResponse(mp3Path);

      context.read<MessagesProvider>().addMessage(
        title: "Legalmate",
        subTitle: "Voice Response",
        desc: "Question:\n$aiQuery\nAnswer: $aiText",
      );

      setState(() => currentStatus = "Calling");
      await _updateState();
    } catch (e) {
      debugPrint("❌ SERVER ERROR: $e");
    }
  }

  /* ===============================
     PLAY RESPONSE (FIXED)
  =============================== */
  Future<void> _playResponse(String path) async {
    await _statusPlayer.stop();
    await _responsePlayer.stop();

    await _responsePlayer.setReleaseMode(ReleaseMode.stop);

    await _responsePlayer.play(DeviceFileSource(path), volume: 1.0);

    await _responsePlayer.onPlayerComplete.first;
  }

  /* ===============================
     KEYPAD
  =============================== */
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

    _updateState();
  }

  @override
  void dispose() {
    _statusPlayer.dispose();
    _responsePlayer.dispose();
    _recorder.dispose();
    super.dispose();
  }

  /* ===============================
     UI
  =============================== */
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

            const SizedBox(height: 6),

            Text(
              liveNumber,
              style: const TextStyle(color: Colors.greenAccent, fontSize: 22),
            ),

            const SizedBox(height: 6),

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
              itemBuilder: (_, i) => GestureDetector(
                onTap: () => addDigit(keys[i]),
                child: Container(
                  decoration: const BoxDecoration(
                    shape: BoxShape.circle,
                    color: Colors.white12,
                  ),
                  child: Center(
                    child: Text(
                      keys[i],
                      style: const TextStyle(color: Colors.white, fontSize: 26),
                    ),
                  ),
                ),
              ),
            ),

            const SizedBox(height: 30),

            FloatingActionButton(
              backgroundColor: Colors.red,
              child: const Icon(Icons.call_end),
              onPressed: () async {
                await _statusPlayer.stop();
                await _responsePlayer.stop();
                await _stopRecording();
                Navigator.pop(context);
              },
            ),
          ],
        ),
      ),
    );
  }
}
