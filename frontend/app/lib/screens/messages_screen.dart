import 'package:app/provider/message_provider.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'message_detail_screen.dart';

class MessagesScreen extends StatelessWidget {
  const MessagesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final messagesProvider = context.watch<MessagesProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text("Messages")),
      body: messagesProvider.messages.isEmpty
          ? const Center(child: Text("No messages yet"))
          : ListView.builder(
              itemCount: messagesProvider.messages.length,
              itemBuilder: (_, i) {
                final item = messagesProvider.messages[i];
                return ListTile(
                  title: Text(item.title),
                  subtitle: Text(item.subTitle),
                  onTap: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (_) => MessageDetailScreen(
                          title: item.title,
                          desc: item.desc,
                        ),
                      ),
                    );
                  },
                );
              },
            ),
    );
  }
}
