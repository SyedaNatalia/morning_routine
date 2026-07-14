// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/fade_slide_in.dart';
import '../widgets/confirm_dialog.dart';
import '../routes/app_routes.dart';
import '../services/auth_service.dart';
import '../services/routine_service.dart';
import 'dart:io';
import 'package:image_picker/image_picker.dart';
import '../services/api_service.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  String userName = '';
  String userEmail = '';
  String? profilePicturePath;
  bool isUploadingPicture = false;
  int currentStreak = 0;
  int bestStreak = 0;
  int activeDays = 0;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    final name = await AuthService.getUserName();
    final email = await AuthService.getUserEmail();

    final picture = await AuthService.getProfilePicture();
setState(() {
  userName = name ?? 'User';
  userEmail = email ?? '';
  profilePicturePath = (picture != null && picture.isNotEmpty) ? picture : null;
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

        final today = DateTime.now();
        final todayNormalized = DateTime(today.year, today.month, today.day);

        int streak = 0;
        DateTime cursor = todayNormalized;
        if (!dates.contains(cursor)) {
          cursor = cursor.subtract(const Duration(days: 1));
        }
        while (dates.contains(cursor)) {
          streak++;
          cursor = cursor.subtract(const Duration(days: 1));
        }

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

        setState(() {
          currentStreak = streak;
          bestStreak = best;
          activeDays = dates.length;
        });
      }
    } catch (_) {
    }
  }

  Future<void> _pickAndUploadImage() async {
  final picker = ImagePicker();
  final pickedFile = await picker.pickImage(source: ImageSource.gallery, imageQuality: 70);

  if (pickedFile == null) return;

  setState(() => isUploadingPicture = true);

  try {
    final result = await AuthService.uploadProfilePicture(File(pickedFile.path));

    if (!mounted) return;
    setState(() => isUploadingPicture = false);

    if (result['success'] == true) {
      setState(() => profilePicturePath = result['user']['profile_picture']);
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(result['message'] ?? 'Upload failed')),
      );
    }
  } catch (e) {
    if (!mounted) return;
    setState(() => isUploadingPicture = false);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('Connection error: $e')),
    );
  }
}

  Future<void> _handleLogout(BuildContext context) async {
    final confirmed = await showConfirmDialog(
      context,
      title: 'Log Out?',
      message: 'Are you sure you want to log out? You will need to sign in again to access your routine.',
      confirmLabel: 'Log Out',
      icon: Icons.logout_rounded,
    );
    if (confirmed && context.mounted) {
      await AuthService.logout();
      if (context.mounted) {
        Navigator.of(context).pushNamedAndRemoveUntil(AppRoutes.login, (route) => false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SingleChildScrollView(
        child: Column(
          children: [
            Container(
              width: double.infinity,
              padding: const EdgeInsets.fromLTRB(24, 60, 24, 32),
              decoration: const BoxDecoration(
                gradient: AppGradients.sunriseDeep,
                borderRadius: BorderRadius.only(
                  bottomLeft: Radius.circular(AppRadius.xl),
                  bottomRight: Radius.circular(AppRadius.xl),
                ),
              ),
              child: Column(
                children: [
                  ScaleIn(
  child: GestureDetector(
    onTap: isUploadingPicture ? null : _pickAndUploadImage,
    child: Stack(
      children: [
        Container(
          width: 88,
          height: 88,
          decoration: BoxDecoration(
            color: Colors.white.withOpacity(0.25),
            shape: BoxShape.circle,
            border: Border.all(color: Colors.white, width: 3),
            image: profilePicturePath != null
                ? DecorationImage(
                    image: NetworkImage('${ApiService.baseUrl}/$profilePicturePath'),
                    fit: BoxFit.cover,
                  )
                : null,
          ),
          child: isUploadingPicture
              ? const Center(child: CircularProgressIndicator(color: Colors.white))
              : (profilePicturePath == null
                  ? const Icon(Icons.person_rounded, color: Colors.white, size: 44)
                  : null),
        ),
        Positioned(
          bottom: 0,
          right: 0,
          child: Container(
            padding: const EdgeInsets.all(6),
            decoration: const BoxDecoration(color: AppColors.primary, shape: BoxShape.circle),
            child: const Icon(Icons.camera_alt_rounded, color: Colors.white, size: 14),
          ),
        ),
      ],
    ),
  ),
),
                  const SizedBox(height: 14),
                  Text(userName, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: Colors.white)),
                  const SizedBox(height: 2),
                  Text(userEmail, style: TextStyle(fontSize: 13, color: Colors.white.withOpacity(0.85))),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(20),
              child: FadeSlideIn(
                child: Column(
                  children: [
                    Row(
                      children: [
                        Expanded(child: _MiniStat(label: 'Streak', value: '$currentStreak', icon: Icons.local_fire_department_rounded)),
                        const SizedBox(width: 14),
                        Expanded(child: _MiniStat(label: 'Best', value: '$bestStreak', icon: Icons.emoji_events_rounded)),
                        const SizedBox(width: 14),
                        Expanded(child: _MiniStat(label: 'Active Days', value: '$activeDays', icon: Icons.check_circle_rounded)),
                      ],
                    ),
                    const SizedBox(height: 24),
                    _ProfileMenuItem(
  icon: Icons.edit_rounded,
  label: 'Edit Profile',
  onTap: () async {
    final updated = await Navigator.of(context).pushNamed(AppRoutes.editProfile);
    if (updated == true) _loadProfile(); // naam/email reload
  },
),

                    _ProfileMenuItem(
                      icon: Icons.calendar_month_rounded,
                      label: 'Activity History',
                      onTap: () => Navigator.of(context).pushNamed(AppRoutes.history),
                    ),
                    _ProfileMenuItem(
  icon: Icons.notifications_outlined,
  label: 'Notifications',
  onTap: () => Navigator.of(context).pushNamed(AppRoutes.home, arguments: 2),
),
                    _ProfileMenuItem(
                      icon: Icons.settings_outlined,
                      label: 'Settings',
                      onTap: () => Navigator.of(context).pushNamed(AppRoutes.settings),
                    ),
                    _ProfileMenuItem(
                      icon: Icons.help_outline_rounded,
                      label: 'Help & Support',
                      onTap: () {},
                    ),
                    _ProfileMenuItem(
                      icon: Icons.logout_rounded,
                      label: 'Log Out',
                      color: AppColors.streakFlame,
                      onTap: () => _handleLogout(context),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MiniStat extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  const _MiniStat({required this.label, required this.value, required this.icon});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 18),
      decoration: BoxDecoration(
        color: context.colors.surface,
        borderRadius: BorderRadius.circular(AppRadius.lg),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 12, offset: const Offset(0, 4))],
      ),
      child: Column(
        children: [
          Icon(icon, color: AppColors.primary, size: 22),
          const SizedBox(height: 8),
          Text(value, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: context.colors.textPrimary)),
          Text(label, style: TextStyle(fontSize: 11, color: context.colors.textMuted)),
        ],
      ),
    );
  }
}

class _ProfileMenuItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color? color;
  final VoidCallback onTap;

  const _ProfileMenuItem({required this.icon, required this.label, required this.onTap, this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(color: context.colors.surface, borderRadius: BorderRadius.circular(AppRadius.md)),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.md),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            child: Row(
              children: [
                Icon(icon, color: color ?? AppColors.primary, size: 22),
                const SizedBox(width: 14),
                Expanded(child: Text(label, style: TextStyle(fontWeight: FontWeight.w600, color: color ?? context.colors.textPrimary))),
                Icon(Icons.arrow_forward_ios_rounded, size: 14, color: context.colors.textMuted),
              ],
            ),
          ),
        ),
      ),
    );
  }
}