// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../models/activity_model.dart';
import '../theme/app_theme.dart';
import '../widgets/activity_card.dart';
import '../widgets/app_back_button.dart';
import '../widgets/fade_slide_in.dart';
import '../services/routine_service.dart';
import '../utils/icon_mapper.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  late DateTime targetMonth;
  Map<int, List<ActivityModel>> monthlyRecord = {};
  int? selectedDay;
  bool isLoading = true;
  String? errorMessage;

  static const _monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  static const _weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    targetMonth = DateTime(now.year, now.month, 1);
    _loadHistory();
  }

  int get _daysInMonth => DateTime(targetMonth.year, targetMonth.month + 1, 0).day;

  Future<void> _loadHistory() async {
    setState(() {
      isLoading = true;
      errorMessage = null;
    });

    try {
      final result = await RoutineService.getHistory(targetMonth.year, targetMonth.month);

      if (result['success'] == true) {
        final List<dynamic> rows = result['history'];
        final record = <int, List<ActivityModel>>{};

        for (final row in rows) {
          final dateStr = row['completed_date'].toString().split('T')[0]; // yyyy-mm-dd
          final day = int.parse(dateStr.split('-')[2]);
          record.putIfAbsent(day, () => []);
          record[day]!.add(ActivityModel(
            id: row['activity_id'].toString(),
            name: row['name'],
            durationMinutes: row['duration_minutes'],
            icon: IconMapper.get(row['icon']),
            isCompleted: true,
          ));
        }

        setState(() {
          monthlyRecord = record;
          isLoading = false;
        });
      } else {
        setState(() {
          errorMessage = result['message'] ?? 'Failed to load history';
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

  void _changeMonth(int delta) {
    setState(() {
      targetMonth = DateTime(targetMonth.year, targetMonth.month + delta, 1);
      selectedDay = null;
    });
    _loadHistory();
  }

  Color _colorForCount(int count) {
    if (count == 0) return context.colors.textMuted.withOpacity(0.08);
    if (count <= 2) return AppColors.primary.withOpacity(0.3);
    if (count <= 4) return AppColors.primary.withOpacity(0.6);
    return AppColors.primary;
  }

  @override
  Widget build(BuildContext context) {
    final firstWeekdayOffset = DateTime(targetMonth.year, targetMonth.month, 1).weekday - 1;
    final activeDays = monthlyRecord.values.where((a) => a.isNotEmpty).length;
    final totalActivities = monthlyRecord.values.fold<int>(0, (sum, a) => sum + a.length);

    return Scaffold(
      appBar: AppBar(
        leading: AppBackButton(color: context.colors.textPrimary),
        title: Text('${_monthNames[targetMonth.month - 1]} ${targetMonth.year}'),
        actions: [
          IconButton(icon: const Icon(Icons.chevron_left_rounded), onPressed: () => _changeMonth(-1)),
          IconButton(icon: const Icon(Icons.chevron_right_rounded), onPressed: () => _changeMonth(1)),
        ],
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
                        ElevatedButton(onPressed: _loadHistory, child: const Text('Retry')),
                      ],
                    ),
                  ),
                )
              : ListView(
                  padding: const EdgeInsets.all(20),
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: _SummaryCard(
                            icon: Icons.event_available_rounded,
                            gradient: AppGradients.sunriseDeep,
                            label: 'Active Days',
                            value: '$activeDays/$_daysInMonth',
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: _SummaryCard(
                            icon: Icons.checklist_rtl_rounded,
                            gradient: AppGradients.calm,
                            label: 'Activities Logged',
                            value: '$totalActivities',
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: context.colors.surface,
                        borderRadius: BorderRadius.circular(AppRadius.lg),
                        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 12, offset: const Offset(0, 4))],
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Tap a day to see what you did', style: TextStyle(fontWeight: FontWeight.w600, color: context.colors.textPrimary)),
                          const SizedBox(height: 14),
                          Row(
                            children: _weekdayLabels
                                .map((d) => Expanded(
                                      child: Center(
                                        child: Text(d, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: context.colors.textMuted)),
                                      ),
                                    ))
                                .toList(),
                          ),
                          const SizedBox(height: 8),
                          GridView.builder(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: firstWeekdayOffset + _daysInMonth,
                            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: 7,
                              mainAxisSpacing: 6,
                              crossAxisSpacing: 6,
                              childAspectRatio: 1,
                            ),
                            itemBuilder: (context, index) {
                              if (index < firstWeekdayOffset) return const SizedBox.shrink();
                              final day = index - firstWeekdayOffset + 1;
                              final count = monthlyRecord[day]?.length ?? 0;
                              final isSelected = selectedDay == day;
                              return GestureDetector(
                                onTap: () => setState(() => selectedDay = isSelected ? null : day),
                                child: Container(
                                  alignment: Alignment.center,
                                  decoration: BoxDecoration(
                                    color: _colorForCount(count),
                                    borderRadius: BorderRadius.circular(8),
                                    border: isSelected ? Border.all(color: AppColors.primaryDark, width: 2) : null,
                                  ),
                                  child: Text(
                                    '$day',
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.w600,
                                      color: count > 2 ? Colors.white : context.colors.textPrimary,
                                    ),
                                  ),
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
                                return Container(
                                  margin: const EdgeInsets.symmetric(horizontal: 2),
                                  width: 12,
                                  height: 12,
                                  decoration: BoxDecoration(
                                    color: _colorForCount(i * 2),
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
                    ),
                    const SizedBox(height: 20),
                    if (selectedDay != null) _buildDayRecord(selectedDay!),
                  ],
                ),
    );
  }

  Widget _buildDayRecord(int day) {
    final activities = monthlyRecord[day] ?? [];
    return FadeSlideIn(
      key: ValueKey(day),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '${_monthNames[targetMonth.month - 1]} $day',
            style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16, color: context.colors.textPrimary),
          ),
          const SizedBox(height: 4),
          Text(
            activities.isEmpty ? 'No activities recorded' : '${activities.length} activities completed',
            style: TextStyle(color: context.colors.textMuted, fontSize: 13),
          ),
          const SizedBox(height: 14),
          if (activities.isEmpty)
            Container(
              padding: const EdgeInsets.all(24),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: context.colors.surface,
                borderRadius: BorderRadius.circular(AppRadius.lg),
              ),
              child: Text('Looks like a rest day 🌙', style: TextStyle(color: context.colors.textMuted)),
            )
          else
            ...activities.map((a) => ActivityCard(activity: a)),
        ],
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  final IconData icon;
  final Gradient gradient;
  final String label;
  final String value;

  const _SummaryCard({required this.icon, required this.gradient, required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: gradient,
        borderRadius: BorderRadius.circular(AppRadius.lg),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.06), blurRadius: 14, offset: const Offset(0, 6)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: Colors.white, size: 26),
          const SizedBox(height: 10),
          Text(value, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Colors.white)),
          const SizedBox(height: 2),
          Text(label, style: TextStyle(fontSize: 12, color: Colors.white.withOpacity(0.9))),
        ],
      ),
    );
  }
}