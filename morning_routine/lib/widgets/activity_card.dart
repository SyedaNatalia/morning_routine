// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../models/activity_model.dart';
import '../theme/app_theme.dart';

class ActivityCard extends StatelessWidget {
  final ActivityModel activity;
  final VoidCallback? onToggle;
  final VoidCallback? onRemove;
  final bool showDragHandle;

  const ActivityCard({
    super.key,
    required this.activity,
    this.onToggle,
    this.onRemove,
    this.showDragHandle = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: context.colors.surface,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          if (showDragHandle)
            Padding(
              padding: EdgeInsets.only(right: 8),
              child: Icon(Icons.drag_indicator_rounded, color: context.colors.textMuted),
            ),
          Container(
            width: 46,
            height: 46,
            decoration: BoxDecoration(
              color: activity.isCompleted
                  ? AppColors.success.withOpacity(0.15)
                  : AppColors.primary.withOpacity(0.12),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(
              activity.icon,
              color: activity.isCompleted ? AppColors.success : AppColors.primary,
              size: 24,
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  activity.name,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                    color: context.colors.textPrimary,
                    decoration: activity.isCompleted ? TextDecoration.lineThrough : null,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  '${activity.durationMinutes} min',
                  style: TextStyle(fontSize: 12, color: context.colors.textMuted),
                ),
              ],
            ),
          ),
          if (onRemove != null)
            IconButton(
              icon: Icon(Icons.close_rounded, color: context.colors.textMuted, size: 20),
              onPressed: onRemove,
            )
          else if (onToggle != null)
            GestureDetector(
              onTap: onToggle,
              child: Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: activity.isCompleted ? AppColors.success : Colors.transparent,
                  border: Border.all(
                    color: activity.isCompleted ? AppColors.success : context.colors.textMuted,
                    width: 2,
                  ),
                ),
                child: activity.isCompleted
                    ? const Icon(Icons.check_rounded, color: Colors.white, size: 18)
                    : null,
              ),
            ),
        ],
      ),
    );
  }
}
