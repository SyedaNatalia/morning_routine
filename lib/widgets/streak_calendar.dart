// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class StreakCalendar extends StatelessWidget {
  final Map<int, double> completionData;

  const StreakCalendar({super.key, required this.completionData});

  Color _colorForPercent(BuildContext context, double percent) {
    if (percent == 0) return context.colors.textMuted.withOpacity(0.08);
    if (percent < 0.4) return AppColors.primary.withOpacity(0.25);
    if (percent < 0.8) return AppColors.primary.withOpacity(0.55);
    return AppColors.primary;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: context.colors.surface,
        borderRadius: BorderRadius.circular(AppRadius.lg),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 12, offset: const Offset(0, 4)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Last 30 Days', style: TextStyle(fontWeight: FontWeight.w600, color: context.colors.textPrimary)),
          const SizedBox(height: 12),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: 30,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 10,
              mainAxisSpacing: 6,
              crossAxisSpacing: 6,
              childAspectRatio: 1,
            ),
            itemBuilder: (context, index) {
              final percent = completionData[index] ?? 0.0;
              return Container(
                decoration: BoxDecoration(
                  color: _colorForPercent(context, percent),
                  borderRadius: BorderRadius.circular(8),
                ),
              );
            },
          ),
          const SizedBox(height: 10),
          Row(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              Text('Less', style: TextStyle(fontSize: 11, color: context.colors.textMuted)),
              const SizedBox(width: 6),
              ...List.generate(4, (i) {
                final p = i / 3;
                return Container(
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  width: 12,
                  height: 12,
                  decoration: BoxDecoration(
                    color: _colorForPercent(context, p),
                    borderRadius: BorderRadius.circular(4),
                  ),
                );
              }),
              const SizedBox(width: 6),
              Text('More', style: TextStyle(fontSize: 11, color: context.colors.textMuted)),
            ],
          ),
        ],
      ),
    );
  }
}
