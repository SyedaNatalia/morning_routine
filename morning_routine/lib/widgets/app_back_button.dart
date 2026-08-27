import 'package:flutter/material.dart';

class AppBackButton extends StatelessWidget {
  final Color color;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry margin;

  const AppBackButton({
    super.key,
    this.color = Colors.white,
    this.onTap,
    this.margin = const EdgeInsets.only(left: 2, top: 2, bottom: 2),
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: margin,
      child: IconButton(
        padding: const EdgeInsets.all(6),
        constraints: const BoxConstraints(minWidth: 36, minHeight: 36),
        alignment: Alignment.centerLeft,
        icon: Icon(Icons.arrow_back_ios_new_rounded, color: color, size: 20),
        onPressed: onTap ?? () => Navigator.of(context).pop(),
      ),
    );
  }
}
