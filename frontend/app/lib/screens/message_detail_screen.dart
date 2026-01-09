import 'package:flutter/material.dart';

class MessageDetailScreen extends StatelessWidget {
  final String title;
  final String desc;
  const MessageDetailScreen({
    super.key,
    required this.title,
    required this.desc,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Column(
        children: [
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Align(alignment: Alignment.centerLeft, child: Text(title)),
                // Align(alignment: Alignment.centerRight, child: Text("Hi")),
                Align(alignment: Alignment.centerLeft, child: Text(desc)),
              ],
            ),
          ),
          const Padding(
            padding: EdgeInsets.all(8),
            child: TextField(
              enabled: false, // ⛔ makes it un-editable
              decoration: InputDecoration(
                hintText: "Can't send message",
                border: OutlineInputBorder(),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
