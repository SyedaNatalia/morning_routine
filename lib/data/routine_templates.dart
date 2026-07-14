import 'package:flutter/material.dart';
import '../models/activity_model.dart';
import '../theme/app_theme.dart';

class RoutineTemplates {
  static List<RoutineTemplateModel> get all => [
        RoutineTemplateModel(
          id: 'basic',
          title: 'Basic Routine',
          description: 'Simple and easy — great for beginners',
          icon: Icons.wb_sunny_rounded,
          color: AppColors.primary,
          activities: [
            ActivityModel(id: 'a1', name: 'Drink a glass of water', durationMinutes: 2, icon: Icons.water_drop_rounded),
            ActivityModel(id: 'a2', name: 'Make your bed', durationMinutes: 3, icon: Icons.bed_rounded),
            ActivityModel(id: 'a3', name: 'Wash up / hygiene', durationMinutes: 5, icon: Icons.face_retouching_natural_rounded),
            ActivityModel(id: 'a4', name: 'Light stretching', durationMinutes: 5, icon: Icons.self_improvement_rounded),
            ActivityModel(id: 'a5', name: 'Breakfast', durationMinutes: 15, icon: Icons.free_breakfast_rounded),
          ],
        ),
        RoutineTemplateModel(
          id: 'fitness',
          title: 'Fitness Focused',
          description: 'Start your day with energy and movement',
          icon: Icons.fitness_center_rounded,
          color: AppColors.streakFlame,
          activities: [
            ActivityModel(id: 'b1', name: 'Drink water', durationMinutes: 2, icon: Icons.water_drop_rounded),
            ActivityModel(id: 'b2', name: 'Warm-up stretch', durationMinutes: 5, icon: Icons.accessibility_new_rounded),
            ActivityModel(id: 'b3', name: 'Workout / Exercise', durationMinutes: 20, icon: Icons.fitness_center_rounded),
            ActivityModel(id: 'b4', name: 'Shower', durationMinutes: 10, icon: Icons.shower_rounded),
            ActivityModel(id: 'b5', name: 'Protein breakfast', durationMinutes: 15, icon: Icons.restaurant_rounded),
          ],
        ),
        RoutineTemplateModel(
          id: 'study',
          title: 'Study Focused',
          description: 'Perfect for focus and productivity',
          icon: Icons.menu_book_rounded,
          color: const Color(0xFF6C8EF5),
          activities: [
            ActivityModel(id: 'c1', name: 'Drink water', durationMinutes: 2, icon: Icons.water_drop_rounded),
            ActivityModel(id: 'c2', name: 'No-phone first hour', durationMinutes: 60, icon: Icons.phonelink_off_rounded),
            ActivityModel(id: 'c3', name: 'Revision / Reading', durationMinutes: 30, icon: Icons.menu_book_rounded),
            ActivityModel(id: 'c4', name: 'Breakfast', durationMinutes: 15, icon: Icons.free_breakfast_rounded),
            ActivityModel(id: 'c5', name: "Write today's goals", durationMinutes: 5, icon: Icons.checklist_rounded),
          ],
        ),
        RoutineTemplateModel(
          id: 'mindfulness',
          title: 'Mindfulness & Self-Care',
          description: 'Calm, gratitude, and gentle reflection',
          icon: Icons.spa_rounded,
          color: const Color(0xFF6FCF97),
          activities: [
            ActivityModel(id: 'd1', name: 'Meditation', durationMinutes: 10, icon: Icons.self_improvement_rounded),
            ActivityModel(id: 'd2', name: 'Journaling', durationMinutes: 15, icon: Icons.edit_note_rounded),
            ActivityModel(id: 'd3', name: 'Reflect on gratitude', durationMinutes: 3, icon: Icons.favorite_rounded),
            ActivityModel(id: 'd4', name: 'Light stretching', durationMinutes: 5, icon: Icons.self_improvement_rounded),
            ActivityModel(id: 'd5', name: 'Breakfast', durationMinutes: 15, icon: Icons.free_breakfast_rounded),
          ],
        ),
      ];

  static RoutineTemplateModel get custom => RoutineTemplateModel(
        id: 'custom',
        title: 'Custom Routine',
        description: 'Pick your own activities',
        icon: Icons.tune_rounded,
        color: AppColors.textMuted,
        activities: [],
      );

  static List<ActivityModel> get activityLibrary => [
        ActivityModel(id: 'lib1', name: 'Drink water', durationMinutes: 2, icon: Icons.water_drop_rounded),
        ActivityModel(id: 'lib2', name: 'Prayer', durationMinutes: 10, icon: Icons.mosque_rounded),
        ActivityModel(id: 'lib3', name: 'Exercise / Stretching', durationMinutes: 15, icon: Icons.fitness_center_rounded),
        ActivityModel(id: 'lib4', name: 'Journaling', durationMinutes: 5, icon: Icons.edit_note_rounded),
        ActivityModel(id: 'lib5', name: 'Skincare / Hygiene', durationMinutes: 8, icon: Icons.face_retouching_natural_rounded),
        ActivityModel(id: 'lib6', name: 'Healthy breakfast', durationMinutes: 15, icon: Icons.free_breakfast_rounded),
        ActivityModel(id: 'lib7', name: 'No-phone first hour', durationMinutes: 60, icon: Icons.phonelink_off_rounded),
        ActivityModel(id: 'lib8', name: 'Meditation', durationMinutes: 10, icon: Icons.self_improvement_rounded),
        ActivityModel(id: 'lib9', name: 'Make your bed', durationMinutes: 3, icon: Icons.bed_rounded),
        ActivityModel(id: 'lib10', name: 'Reading', durationMinutes: 15, icon: Icons.menu_book_rounded),
      ];
}
