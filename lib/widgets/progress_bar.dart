import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class RoutineProgressBar extends StatelessWidget {
  final int completed;
  final int total;

  const RoutineProgressBar({super.key, required this.completed, required this.total});

  @override
  Widget build(BuildContext context) {
    final percent = total == 0 ? 0.0 : completed / total;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              '$completed / $total tasks done',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: context.colors.textPrimary),
            ),
            Text(
              '${(percent * 100).round()}%',
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.primary),
            ),
          ],
        ),
        const SizedBox(height: 8),
        ClipRRect(
          borderRadius: BorderRadius.circular(10),
          child: LinearProgressIndicator(
            value: percent,
            minHeight: 10,
            // ignore: deprecated_member_use
            backgroundColor: context.colors.textMuted.withOpacity(0.12),
            valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primary),
          ),
        ),
      ],
    );
  }
}
