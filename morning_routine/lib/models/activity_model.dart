import 'package:flutter/material.dart';

class ActivityModel {
  final String id;
  final String name;
  final int durationMinutes;
  final IconData icon;
  bool isCompleted;

  ActivityModel({
    required this.id,
    required this.name,
    required this.durationMinutes,
    required this.icon,
    this.isCompleted = false,
  });
}

class RoutineTemplateModel {
  final String id;
  final String title;
  final String description;
  final IconData icon;
  final Color color;
  final List<ActivityModel> activities;

  RoutineTemplateModel({
    required this.id,
    required this.title,
    required this.description,
    required this.icon,
    required this.color,
    required this.activities,
  });
}
