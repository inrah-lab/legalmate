import 'package:flutter/material.dart';

class MessageItem {
  final String title;
  final String subTitle;
  final String desc;

  MessageItem({
    required this.title,
    required this.subTitle,
    required this.desc,
  });
}

class MessagesProvider extends ChangeNotifier {
  final List<MessageItem> _messages = [];

  List<MessageItem> get messages => _messages;

  void addMessage({
    required String title,
    required String subTitle,
    required String desc,
  }) {
    _messages.insert(
      0,
      MessageItem(title: title, subTitle: subTitle, desc: desc),
    );
    notifyListeners();
  }
}
