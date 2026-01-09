import 'package:flutter/material.dart';
import 'call_screen.dart';

class KeypadScreen extends StatefulWidget {
  const KeypadScreen({super.key});

  @override
  State<KeypadScreen> createState() => _KeypadScreenState();
}

class _KeypadScreenState extends State<KeypadScreen> {
  String number = "";
  List<String> tollFreeNo = ["0", "001", "002", "1891"];

  void add(String val) {
    setState(() => number += val);
  }

  void clearAll() {
    setState(() => number = "");
  }

  void backspace() {
    if (number.isNotEmpty) {
      setState(() {
        number = number.substring(0, number.length - 1);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Dial Pad')),
      body: Column(
        children: [
          const SizedBox(height: 20),
          Text(number, style: const TextStyle(fontSize: 28)),
          const SizedBox(height: 20),

          Expanded(
            child: GridView.builder(
              padding: const EdgeInsets.all(20),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 3,
                childAspectRatio: 1.2,
              ),
              itemCount: 12,
              itemBuilder: (context, index) {
                final keys = [
                  '1',
                  '2',
                  '3',
                  '4',
                  '5',
                  '6',
                  '7',
                  '8',
                  '9',
                  '*',
                  '0',
                  '#',
                ];
                // return ElevatedButton(
                //   onPressed: () => add(keys[index]),
                //   child: Text(
                //     keys[index],
                //     style: const TextStyle(fontSize: 26),
                //   ),
                // );
                return GestureDetector(
                  onTap: () => add(keys[index]),
                  child: Container(
                    decoration: const BoxDecoration(
                      shape: BoxShape.circle,
                      color: Colors.white12,
                    ),
                    padding: EdgeInsets.all(30),
                    child: Center(
                      child: Text(
                        keys[index],
                        style: const TextStyle(fontSize: 26),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),

          // FloatingActionButton(
          //   backgroundColor: Colors.green,
          //   child: const Icon(Icons.call),
          //   onPressed: () {
          //     if (tollFreeNo.contains(number)) {
          //       Navigator.push(
          //         context,
          //         MaterialPageRoute(builder: (_) => CallScreen(number: number)),
          //       );
          //     }
          //   },
          // ),
          Padding(
            padding: const EdgeInsets.only(bottom: 20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // Clear
                FloatingActionButton(
                  heroTag: 'clear',
                  elevation: 0,
                  splashColor: Colors.transparent,
                  backgroundColor: Colors.transparent,
                  hoverElevation: 0,
                  child: const Icon(Icons.cancel_presentation),
                  onPressed: clearAll,
                ),

                const SizedBox(width: 25),

                // Call
                FloatingActionButton(
                  heroTag: 'call',
                  backgroundColor: Colors.green,
                  child: const Icon(Icons.call),
                  onPressed: number.isEmpty
                      ? null
                      : () {
                          if (tollFreeNo.contains(number)) {
                            Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (_) => CallScreen(number: number),
                              ),
                            );
                          } else {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                content: Text("Not valid toll free number"),
                                duration: Duration(seconds: 1),
                              ),
                            );
                          }
                        },
                ),

                const SizedBox(width: 25),

                // Backspace
                FloatingActionButton(
                  heroTag: 'backspace',
                  elevation: 0,
                  splashColor: Colors.transparent,
                  backgroundColor: Colors.transparent,
                  hoverElevation: 0,
                  child: const Icon(Icons.backspace),
                  onPressed: backspace,
                ),
              ],
            ),
          ),
          // const SizedBox(height: 20),
        ],
      ),
    );
  }
}
