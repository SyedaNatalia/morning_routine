// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../models/activity_model.dart';
import '../theme/app_theme.dart';
import '../widgets/fade_slide_in.dart';
import '../widgets/app_back_button.dart';
import '../routes/app_routes.dart';
import '../services/routine_service.dart';
import '../utils/icon_mapper.dart';

class TemplateSelectionScreen extends StatefulWidget {
  const TemplateSelectionScreen({super.key});

  @override
  State<TemplateSelectionScreen> createState() => _TemplateSelectionScreenState();
}

class _TemplateSelectionScreenState extends State<TemplateSelectionScreen> {
  List<RoutineTemplateModel> templates = [];
  bool isLoading = true;
  String? errorMessage;

  @override
  void initState() {
    super.initState();
    _loadTemplates();
  }

  Future<void> _loadTemplates() async {
    setState(() {
      isLoading = true;
      errorMessage = null;
    });

    try {
      final result = await RoutineService.getTemplates();

      if (result['success'] == true) {
        final List<dynamic> data = result['templates'];
        setState(() {
          templates = data.map((t) => RoutineTemplateModel(
            id: t['id'].toString(),
            title: t['title'],
            description: t['description'] ?? '',
            icon: IconMapper.get(t['icon']),
            color: hexToColor(t['color'] ?? '#4A90D9'),
            activities: (t['activities'] as List<dynamic>).map((a) => ActivityModel(
              id: a['id'].toString(),
              name: a['name'],
              durationMinutes: a['duration_minutes'],
              icon: IconMapper.get(a['icon']),
            )).toList(),
          )).toList();
          isLoading = false;
        });
      } else {
        setState(() {
          errorMessage = result['message'] ?? 'Failed to load templates';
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.transparent,
        centerTitle: true,
        title: Text(
          'Choose Your Template', 
          style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
        ),
        leading: AppBackButton(
          color: context.colors.textPrimary,
          onTap: () => Navigator.of(context).pushReplacementNamed(AppRoutes.onboarding),
        ),
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (errorMessage != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(errorMessage!, textAlign: TextAlign.center),
              const SizedBox(height: 16),
              ElevatedButton(onPressed: _loadTemplates, child: const Text('Retry')),
            ],
          ),
        ),
      );
    }

    return ListView(
      physics: const BouncingScrollPhysics(),
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      children: [
        ...templates.asMap().entries.map(
              (entry) => FadeSlideIn(
                delay: Duration(milliseconds: 60 * entry.key),
                child: _TemplateCard(template: entry.value),
              ),
            ),
        const SizedBox(height: 8),
        Material(
          color: Colors.transparent,
          child: InkWell(
            borderRadius: BorderRadius.circular(24),
            onTap: () {
              Navigator.of(context).pushNamed(AppRoutes.routineBuilder, arguments: <ActivityModel>[]);
            },
            child: Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: context.colors.surface,
                borderRadius: BorderRadius.circular(24),
                border: Border.all(color: context.colors.textMuted.withOpacity(0.12), width: 1.5),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.02),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Row(
                children: [
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: context.colors.textMuted.withOpacity(0.08),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Icon(Icons.tune_rounded, color: context.colors.textMuted, size: 22),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Custom Routine', 
                          style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, letterSpacing: -0.3),
                        ),
                        SizedBox(height: 4),
                        Text(
                          'Pick your own activities', 
                          style: TextStyle(color: context.colors.textMuted, fontSize: 13, fontWeight: FontWeight.w500),
                        ),
                      ],
                    ),
                  ),
                  Icon(Icons.arrow_forward_ios_rounded, size: 14, color: context.colors.textMuted.withOpacity(0.7)),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _TemplateCard extends StatelessWidget {
  final RoutineTemplateModel template;
  const _TemplateCard({required this.template});

  @override
  Widget build(BuildContext context) {
    final totalMinutes = template.activities.fold<int>(0, (sum, a) => sum + a.durationMinutes);

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        gradient: AppGradients.card(template.color),
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: template.color.withOpacity(0.24), 
            blurRadius: 20, 
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(24),
          onTap: () {
            Navigator.of(context).pushNamed(
  AppRoutes.activeRoutine,
  arguments: ActiveRoutineArgs(
    routineTitle: template.title,
    routineId: int.parse(template.id),
    activities: List<ActivityModel>.from(
      template.activities.map((a) => ActivityModel(
            id: a.id,
            name: a.name,
            durationMinutes: a.durationMinutes,
            icon: a.icon,
          )),
    ),
  ),
);
          },
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Row(
              children: [
                Container(
                  width: 52,
                  height: 52,
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Icon(template.icon, color: Colors.white, size: 24),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        template.title, 
                        style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: Colors.white, letterSpacing: -0.2),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        template.description, 
                        style: TextStyle(color: Colors.white.withOpacity(0.85), fontSize: 13, fontWeight: FontWeight.w400),
                      ),
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.15),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.access_time_rounded, size: 12, color: Colors.white),
                            const SizedBox(width: 6),
                            Text(
                              '$totalMinutes min  ·  ${template.activities.length} tasks',
                              style: const TextStyle(fontSize: 11, color: Colors.white, fontWeight: FontWeight.w700),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Colors.white),
              ],
            ),
          ),
        ),
      ),
    );
  }
}