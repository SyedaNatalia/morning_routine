// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/streak_calendar.dart';
import '../services/routine_service.dart';

class StatsScreen extends StatefulWidget {
  const StatsScreen({super.key});

  @override
  State<StatsScreen> createState() => _StatsScreenState();
}

class _StatsScreenState extends State<StatsScreen> {
  bool isLoading = true;
  String? errorMessage;

  int currentStreak = 0;
  int bestStreak = 0;
  int thisWeekCount = 0;
  double consistency = 0;
  Map<int, double> last30Days = {};

  @override
  void initState() {
    super.initState();
    _loadStats();
  }

  Future<void> _loadStats() async {
    setState(() {
      isLoading = true;
      errorMessage = null;
    });

    try {
      final result = await RoutineService.getStreak();

      if (result['success'] == true) {
        final List<dynamic> rows = result['dates'];

        final Set<DateTime> dates = rows.map((r) {
          final dateStr = r['completed_date'].toString().split('T')[0];
          final parts = dateStr.split('-');
          return DateTime(int.parse(parts[0]), int.parse(parts[1]), int.parse(parts[2]));
        }).toSet();

        _calculateStats(dates);
        setState(() => isLoading = false);
      } else {
        setState(() {
          errorMessage = result['message'] ?? 'Failed to load stats';
          isLoading = false;
        });
      }
    } catch (e) {
      setState(() {
        errorMessage = 'Connection error: $e';
        isLoading = false;
      });
    }
  }

  void _calculateStats(Set<DateTime> dates) {
    final today = DateTime.now();
    final todayNormalized = DateTime(today.year, today.month, today.day);

    // Current streak
    int streak = 0;
    DateTime cursor = todayNormalized;

    if (!dates.contains(cursor)) {
      cursor = cursor.subtract(const Duration(days: 1));
    }
    while (dates.contains(cursor)) {
      streak++;
      cursor = cursor.subtract(const Duration(days: 1));
    }

    // Best streak
    final sortedDates = dates.toList()..sort();
    int best = 0;
    int running = 0;
    DateTime? prev;
    for (final d in sortedDates) {
      if (prev != null && d.difference(prev).inDays == 1) {
        running++;
      } else {
        running = 1;
      }
      if (running > best) best = running;
      prev = d;
    }

    // This week: last 7 days active percentage
    int weekCount = 0;
    for (int i = 0; i < 7; i++) {
      final d = todayNormalized.subtract(Duration(days: i));
      if (dates.contains(d)) weekCount++;
    }

    // Consistency: last 30 days active percentage
    int activeIn30 = 0;
    final Map<int, double> map30 = {};
    for (int i = 0; i < 30; i++) {
      final d = todayNormalized.subtract(Duration(days: 29 - i));
      final isActive = dates.contains(d);
      map30[i] = isActive ? 1.0 : 0.0;
      if (isActive) activeIn30++;
    }

    setState(() {
      currentStreak = streak;
      bestStreak = best;
      thisWeekCount = weekCount;
      consistency = (activeIn30 / 30) * 100;
      last30Days = map30;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.transparent,
        centerTitle: true,
        title: Text(
          'Stats',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
        ),
      ),
      body: isLoading
          ? const Center(child: CircularProgressIndicator())
          : errorMessage != null
              ? Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(errorMessage!, textAlign: TextAlign.center),
                        const SizedBox(height: 16),
                        ElevatedButton(onPressed: _loadStats, child: const Text('Retry')),
                      ],
                    ),
                  ),
                )
              : ListView(
                  physics: const BouncingScrollPhysics(),
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: _StatCard(
                            icon: Icons.local_fire_department_rounded,
                            gradient: AppGradients.sunriseDeep,
                            label: 'Current Streak',
                            value: '$currentStreak days',
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: _StatCard(
                            icon: Icons.emoji_events_rounded,
                            gradient: const LinearGradient(
                              colors: [Color(0xFFFFB74D), Color(0xFFFFD54F)],
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                            ),
                            label: 'Best Streak',
                            value: '$bestStreak days',
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: _StatCard(
                            icon: Icons.check_circle_rounded,
                            gradient: AppGradients.calm,
                            label: 'This Week',
                            value: '$thisWeekCount/7 days',
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: _StatCard(
                            icon: Icons.percent_rounded,
                            gradient: AppGradients.sunrise,
                            label: 'Consistency',
                            value: '${consistency.toStringAsFixed(0)}%',
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                    Card(
                      elevation: 0,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                      color: context.colors.surface,
                      child: Padding(
                        padding: const EdgeInsets.all(4),
                        child: StreakCalendar(completionData: last30Days),
                      ),
                    ),
                  ],
                ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final IconData icon;
  final Gradient gradient;
  final String label;
  final String value;

  const _StatCard({required this.icon, required this.gradient, required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        gradient: gradient,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 14,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(6),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.2),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: Colors.white, size: 22),
          ),
          const SizedBox(height: 16),
          Text(
            value,
            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: Colors.white, letterSpacing: -0.5),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.85), fontWeight: FontWeight.w500),
          ),
        ],
      ),
    );
  }
}