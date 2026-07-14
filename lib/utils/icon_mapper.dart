import 'package:flutter/material.dart';

class IconMapper {
  static const Map<String, IconData> _icons = {
    'wb_sunny_rounded': Icons.wb_sunny_rounded,
    'water_drop_rounded': Icons.water_drop_rounded,
    'bed_rounded': Icons.bed_rounded,
    'face_retouching_natural_rounded': Icons.face_retouching_natural_rounded,
    'self_improvement_rounded': Icons.self_improvement_rounded,
    'free_breakfast_rounded': Icons.free_breakfast_rounded,
    'fitness_center_rounded': Icons.fitness_center_rounded,
    'accessibility_new_rounded': Icons.accessibility_new_rounded,
    'shower_rounded': Icons.shower_rounded,
    'restaurant_rounded': Icons.restaurant_rounded,
    'menu_book_rounded': Icons.menu_book_rounded,
    'phonelink_off_rounded': Icons.phonelink_off_rounded,
    'checklist_rounded': Icons.checklist_rounded,
    'spa_rounded': Icons.spa_rounded,
    'edit_note_rounded': Icons.edit_note_rounded,
    'favorite_rounded': Icons.favorite_rounded,
    'star_rounded': Icons.star_rounded,
    'tune_rounded': Icons.tune_rounded,
  };

  static IconData get(String? name) {
    return _icons[name] ?? Icons.circle_outlined;
  }

  static String getName(IconData icon) {
    return _icons.entries
        .firstWhere((e) => e.value == icon, orElse: () => const MapEntry('star_rounded', Icons.star_rounded))
        .key;
  }
}

Color hexToColor(String hex) {
  hex = hex.replaceAll('#', '');
  return Color(int.parse('FF$hex', radix: 16));
}