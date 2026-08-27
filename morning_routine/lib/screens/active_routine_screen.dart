import 'package:flutter/material.dart';
import '../models/activity_model.dart';
import '../theme/app_theme.dart';
import '../widgets/progress_bar.dart';
import '../widgets/app_back_button.dart';
import '../widgets/gradient_button.dart';
import '../widgets/fade_slide_in.dart';
import '../routes/app_routes.dart';
import '../services/routine_service.dart';
import '../services/notification_service.dart';

class ActiveRoutineScreen extends StatefulWidget {
  final String routineTitle;
  final List<ActivityModel> activities;
  final int routineId;

  const ActiveRoutineScreen({
    super.key,
    required this.routineTitle,
    required this.activities,
    required this.routineId,
  });

  @override
  State<ActiveRoutineScreen> createState() => _ActiveRoutineScreenState();
}

class _ActiveRoutineScreenState extends State<ActiveRoutineScreen> {
  int currentIndex = 0;

  int get completedCount => widget.activities.where((a) => a.isCompleted).length;

  Future<void> _completeCurrent() async {
    final activity = widget.activities[currentIndex];

    setState(() {
      activity.isCompleted = true;
      if (currentIndex < widget.activities.length - 1) {
        currentIndex++;
      }
    });

    // activity complete info in backend 
    try {
      await RoutineService.completeActivity(int.parse(activity.id), widget.routineId);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not save progress: $e')),
        );
      }
    }

    if (completedCount == widget.activities.length) {
  NotificationService.createNotification(
    'Routine Complete! 🎉',
    "Great job completing ${widget.routineTitle} today!",
    'routine_complete',
  ).catchError((_) => <String, dynamic>{});
  _showCompletionDialog();
}
  }

  void _showCompletionDialog() {
    showDialog(
      context: context,
      builder: (_) => Dialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.xl)),
        child: Container(
          padding: const EdgeInsets.all(28),
          decoration: BoxDecoration(
            gradient: AppGradients.peach,
            borderRadius: BorderRadius.circular(AppRadius.xl),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ScaleIn(
                child: Container(
                  width: 80,
                  height: 80,
                  decoration: BoxDecoration(gradient: AppGradients.sunrise, shape: BoxShape.circle),
                  child: const Center(child: Text('🎉', style: TextStyle(fontSize: 36))),
                ),
              ),
              const SizedBox(height: 16),
              Text('Routine Complete!', style: Theme.of(context).textTheme.headlineMedium),
              const SizedBox(height: 8),
              Text(
                "Great job! You've completed today's routine. Your streak just grew 🔥",
                textAlign: TextAlign.center,
                style: TextStyle(color: context.colors.textMuted),
              ),
              const SizedBox(height: 20),
             GradientButton(
  label: 'View Stats',
  onPressed: () {
    Navigator.of(context).pop();
    Navigator.of(context).pushNamedAndRemoveUntil(AppRoutes.home, (route) => false, arguments: 1);
  },
),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (widget.activities.isEmpty) {
      return Scaffold(
        appBar: AppBar(leading: AppBackButton(color: context.colors.textPrimary), title: Text(widget.routineTitle)),
        body: const Center(child: Text('No activities found')),
      );
    }

    final activity = widget.activities[currentIndex];

    return Scaffold(
      appBar: AppBar(leading: AppBackButton(color: context.colors.textPrimary), title: Text(widget.routineTitle)),
      body: SafeArea(
  child: Padding(
    padding: const EdgeInsets.all(20),
    child: Column(
          children: [
            RoutineProgressBar(completed: completedCount, total: widget.activities.length),
            const SizedBox(height: 30),
            Expanded(
              child: Center(
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 300),
                  transitionBuilder: (child, animation) => FadeTransition(
                    opacity: animation,
                    child: ScaleTransition(scale: Tween<double>(begin: 0.92, end: 1).animate(animation), child: child),
                  ),
                  child: Container(
                    key: ValueKey(activity.id),
                    padding: const EdgeInsets.all(32),
                    decoration: BoxDecoration(
                      color: context.colors.surface,
                      borderRadius: BorderRadius.circular(AppRadius.xl),
                      boxShadow: [
                        BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 24, offset: const Offset(0, 10)),
                      ],
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 90,
                          height: 90,
                          decoration: BoxDecoration(
                            gradient: activity.isCompleted ? AppGradients.calm : AppGradients.sunrise,
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            activity.icon,
                            size: 44,
                            color: Colors.white,
                          ),
                        ),
                        const SizedBox(height: 24),
                        Text(
                          activity.name,
                          textAlign: TextAlign.center,
                          style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: context.colors.textPrimary),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '${activity.durationMinutes} minutes',
                          style: TextStyle(color: context.colors.textMuted),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 20),
            Row(
              children: [
                if (currentIndex < widget.activities.length - 1)
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => setState(() => currentIndex++),
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.pill)),
                        side: BorderSide(color: context.colors.textMuted),
                      ),
                      child: Text('Skip', style: TextStyle(color: context.colors.textMuted)),
                    ),
                  ),
                if (currentIndex < widget.activities.length - 1) const SizedBox(width: 12),
                Expanded(
                  flex: 2,
                  child: GradientButton(
                    label: activity.isCompleted ? 'Done ✓' : 'Complete',
                    onPressed: activity.isCompleted ? null : _completeCurrent,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
      ),
    );
  }
}