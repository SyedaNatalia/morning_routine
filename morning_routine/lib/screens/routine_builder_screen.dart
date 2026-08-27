// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../data/routine_templates.dart';
import '../models/activity_model.dart';
import '../theme/app_theme.dart';
import '../widgets/activity_card.dart';
import '../widgets/app_back_button.dart';
import '../widgets/gradient_button.dart';
import '../widgets/fade_slide_in.dart';
import '../routes/app_routes.dart';
import '../services/routine_service.dart';
import '../utils/icon_mapper.dart';

class RoutineBuilderScreen extends StatefulWidget {
  final List<ActivityModel> activities;
  const RoutineBuilderScreen({super.key, required this.activities});

  @override
  State<RoutineBuilderScreen> createState() => _RoutineBuilderScreenState();
}

class _RoutineBuilderScreenState extends State<RoutineBuilderScreen> {
  late List<ActivityModel> selected;

  bool isSaving = false;

Future<void> _saveRoutine() async {
  setState(() => isSaving = true);

  try {
    final result = await RoutineService.createRoutine(
      title: 'My Routine',
      description: 'Custom routine',
      icon: 'tune_rounded',
      color: '#4A90D9',
      activities: selected
          .map((a) => {
                'name': a.name,
                'durationMinutes': a.durationMinutes,
                'icon': IconMapper.getName(a.icon),
              })
          .toList(),
    );

    if (!mounted) return;
    setState(() => isSaving = false);

    if (result['success'] == true) {
      final routine = result['routine'];
      final List<dynamic> savedActivities = routine['activities'];

      final activitiesWithRealIds = savedActivities
          .map((a) => ActivityModel(
                id: a['id'].toString(),
                name: a['name'],
                durationMinutes: a['duration_minutes'],
                icon: IconMapper.get(a['icon']),
              ))
          .toList();

      Navigator.of(context).pushNamed(
        AppRoutes.activeRoutine,
        arguments: ActiveRoutineArgs(
          routineTitle: routine['title'],
          routineId: routine['id'],
          activities: activitiesWithRealIds,
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(result['message'] ?? 'Failed to save routine')),
      );
    }
  } catch (e) {
    if (!mounted) return;
    setState(() => isSaving = false);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Connection error: $e')),
    );
  }
}

  @override
  void initState() {
    super.initState();
    selected = List.from(widget.activities);
  }

  void _addFromLibrary(ActivityModel a) {
    if (selected.any((e) => e.id == a.id)) return;
    setState(() {
      selected.add(ActivityModel(id: a.id, name: a.name, durationMinutes: a.durationMinutes, icon: a.icon));
    });
  }

  void _remove(ActivityModel a) {
    setState(() => selected.removeWhere((e) => e.id == a.id));
  }

  Future<void> _showAddCustomActivityBottomSheet() async {
    final nameController = TextEditingController();
    final durationController = TextEditingController(text: '10');
    final formKey = GlobalKey<FormState>();

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
      ),
      builder: (context) => Padding(
        padding: EdgeInsets.only(
          left: 24,
          right: 24,
          top: 12,
          bottom: MediaQuery.of(context).viewInsets.bottom + 24, // Keyboard's automatic handling
        ),
        child: Form(
          key: formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 48,
                  height: 5,
                  decoration: BoxDecoration(
                    color: context.colors.textMuted.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(10),
                  ),
                ),
              ),
              const SizedBox(height: 24),
              Text(
                'Add Your Own Activity', 
                style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800, letterSpacing: -0.3),
              ),
              const SizedBox(height: 6),
              Text(
                'Add something to your routine that isn\'t in the library.',
                style: TextStyle(color: context.colors.textMuted, fontSize: 13, height: 1.3),
              ),
              const SizedBox(height: 24),
              TextFormField(
                controller: nameController,
                autofocus: true,
                style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 15),
                decoration: InputDecoration(
                  hintText: 'Activity name',
                  contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  filled: true,
                  fillColor: context.colors.surface,
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
                ),
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Please enter a name' : null,
              ),
              const SizedBox(height: 14),
              TextFormField(
                controller: durationController,
                keyboardType: TextInputType.number,
                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
                decoration: InputDecoration(
                  hintText: 'Duration (minutes)',
                  contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  filled: true,
                  fillColor: context.colors.surface,
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
                ),
                validator: (v) {
                  final n = int.tryParse(v ?? '');
                  if (n == null || n <= 0) return 'Enter a valid number of minutes';
                  return null;
                },
              ),
              const SizedBox(height: 24),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => Navigator.of(context).pop(),
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 15),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        side: BorderSide(color: context.colors.textMuted.withOpacity(0.2)),
                      ),
                      child: Text('Cancel', style: TextStyle(color: context.colors.textPrimary, fontWeight: FontWeight.w700, fontSize: 14)),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () {
                        if (!formKey.currentState!.validate()) return;
                        final name = nameController.text.trim();
                        final minutes = int.parse(durationController.text.trim());
                        setState(() {
                          selected.add(ActivityModel(
                            id: 'custom_${DateTime.now().microsecondsSinceEpoch}',
                            name: name,
                            durationMinutes: minutes,
                            icon: Icons.star_rounded,
                          ));
                        });
                        Navigator.of(context).pop();
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 15),
                        elevation: 0,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                      ),
                      child: const Text('Add', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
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

  @override
  Widget build(BuildContext context) {
    final totalMinutes = selected.fold<int>(0, (sum, a) => sum + a.durationMinutes);

    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.transparent,
        leading: AppBackButton(color: context.colors.textPrimary),
        centerTitle: true,
        title: Text(
          'Build Your Routine',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 8.0),
            child: IconButton(
              icon: Icon(Icons.add_circle_outline_rounded, size: 24, color: context.colors.textPrimary),
              tooltip: 'Add your own activity',
              onPressed: _showAddCustomActivityBottomSheet,
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView(
              physics: const BouncingScrollPhysics(),
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      'Your Routine (${selected.length})',
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, letterSpacing: -0.3),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.primary.withOpacity(0.08),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        '$totalMinutes min total', 
                        style: const TextStyle(color: AppColors.primary, fontSize: 12, fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                if (selected.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(32),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: context.colors.surface,
                      borderRadius: BorderRadius.circular(24),
                      border: Border.all(color: context.colors.textMuted.withOpacity(0.08), width: 1.5),
                    ),
                    child: Column(
                      children: [
                        Icon(Icons.layers_clear_rounded, color: context.colors.textMuted, size: 32),
                        SizedBox(height: 8),
                        Text(
                          'Add activities from below to get started',
                          style: TextStyle(color: context.colors.textMuted, fontSize: 13, fontWeight: FontWeight.w500),
                        ),
                      ],
                    ),
                  )
                else
                  ...selected.asMap().entries.map(
                        (e) => FadeSlideIn(
                          key: ValueKey(e.value.id),
                          delay: Duration(milliseconds: 40 * e.key),
                          child: Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: ActivityCard(activity: e.value, onRemove: () => _remove(e.value)),
                          ),
                        ),
                      ),
                const SizedBox(height: 28),
                const Text(
                  'Activity Library', 
                  style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, letterSpacing: -0.3),
                ),
                const SizedBox(height: 12),
                ...RoutineTemplates.activityLibrary
                    .where((lib) => !selected.any((s) => s.id == lib.id))
                    .map(
                      (a) => Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: context.colors.surface,
                          borderRadius: BorderRadius.circular(24),
                          border: Border.all(color: context.colors.textMuted.withOpacity(0.08), width: 1.5),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.01),
                              blurRadius: 8,
                              offset: const Offset(0, 4),
                            ),
                          ],
                        ),
                        child: Material(
                          color: Colors.transparent,
                          child: InkWell(
                            borderRadius: BorderRadius.circular(24),
                            onTap: () => _addFromLibrary(a),
                            child: Padding(
                              padding: const EdgeInsets.all(16),
                              child: Row(
                                children: [
                                  Container(
                                    padding: const EdgeInsets.all(10),
                                    decoration: BoxDecoration(
                                      color: AppColors.primary.withOpacity(0.08),
                                      borderRadius: BorderRadius.circular(14),
                                    ),
                                    child: Icon(a.icon, color: AppColors.primary, size: 20),
                                  ),
                                  const SizedBox(width: 14),
                                  Expanded(
                                    child: Text(
                                      a.name, 
                                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, letterSpacing: -0.1),
                                    ),
                                  ),
                                  Text(
                                    '${a.durationMinutes} min',
                                    style: TextStyle(color: context.colors.textMuted, fontSize: 12, fontWeight: FontWeight.w600),
                                  ),
                                  const SizedBox(width: 12),
                                  const Icon(Icons.add_circle_rounded, color: AppColors.primary, size: 22),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
              ],
            ),
          ),
          Padding(
  padding: EdgeInsets.fromLTRB(20, 10, 20, MediaQuery.of(context).padding.bottom + 20),
  child: GradientButton(
    label: isSaving ? 'Saving...' : 'Save Routine',
    onPressed: (selected.isEmpty || isSaving) ? null : _saveRoutine,
  ),
),
        ],
      ),
    );
  }
}