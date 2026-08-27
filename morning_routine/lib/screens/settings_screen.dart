import 'package:flutter/material.dart';
import 'package:morning_routine/models/activity_model.dart';
import 'package:morning_routine/theme/theme_controller.dart';
import '../theme/app_theme.dart';
import '../widgets/app_back_button.dart';
import '../widgets/confirm_dialog.dart';
import '../routes/app_routes.dart';
import '../services/settings_service.dart';
import '../services/auth_service.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  TimeOfDay wakeTime = const TimeOfDay(hour: 6, minute: 0);
  bool reminderEnabled = true;
  bool soundEnabled = true;
  bool darkMode = false;
  bool isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    try {
      final result = await SettingsService.getSettings();
      if (result['success'] == true) {
        final s = result['settings'];
        setState(() {
          reminderEnabled = s['reminder_enabled'] ?? true;
          soundEnabled = s['sound_enabled'] ?? true;
          darkMode = s['dark_mode'] ?? false;
          isLoading = false;
        });
      } else {
        setState(() => isLoading = false);
      }
    } catch (_) {
      setState(() => isLoading = false);
    }
  }

  Future<void> _saveToggles() async {
    try {
      await SettingsService.updateSettings(
        reminderEnabled: reminderEnabled,
        soundEnabled: soundEnabled,
        darkMode: darkMode,
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not save settings: $e')),
        );
      }
    }
  }

  Future<void> _saveWakeTime(TimeOfDay time) async {
    final hour = time.hour.toString().padLeft(2, '0');
    final minute = time.minute.toString().padLeft(2, '0');
    try {
      await SettingsService.updateWakeTime('$hour:$minute:00');
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not save wake time: $e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return Scaffold(
        appBar: AppBar(leading: AppBackButton(color: context.colors.textPrimary), title: const Text('Settings')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      appBar: AppBar(leading: AppBackButton(color: context.colors.textPrimary), title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          _SectionLabel(label: 'Wake-up Time'),
          Container(
            decoration: BoxDecoration(color: context.colors.surface, borderRadius: BorderRadius.circular(AppRadius.lg)),
            child: ListTile(
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.lg)),
              leading: Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(gradient: AppGradients.sunrise, borderRadius: BorderRadius.circular(12)),
                child: const Icon(Icons.alarm_rounded, color: Colors.white, size: 20),
              ),
              title: const Text('Alarm Time'),
              trailing: Text(
                wakeTime.format(context),
                style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.primary),
              ),
              onTap: () async {
                final picked = await showTimePicker(context: context, initialTime: wakeTime);
                if (picked != null) {
                  setState(() => wakeTime = picked);
                  _saveWakeTime(picked);
                }
              },
            ),
          ),
          const SizedBox(height: 24),
          _SectionLabel(label: 'Notifications'),
          Container(
            decoration: BoxDecoration(color: context.colors.surface, borderRadius: BorderRadius.circular(AppRadius.lg)),
            child: Column(
              children: [
                SwitchListTile(
                  activeThumbColor: AppColors.primary,
                  title: const Text('Daily Reminder'),
                  subtitle: const Text('Get notified to start your routine', style: TextStyle(fontSize: 12)),
                  value: reminderEnabled,
                  onChanged: (v) {
                    setState(() => reminderEnabled = v);
                    _saveToggles();
                  },
                ),
                const Divider(height: 1),
                SwitchListTile(
                  activeThumbColor: AppColors.primary,
                  title: const Text('Timer Sound'),
                  value: soundEnabled,
                  onChanged: (v) {
                    setState(() => soundEnabled = v);
                    _saveToggles();
                  },
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          _SectionLabel(label: 'Appearance'),
          Container(
            decoration: BoxDecoration(color: context.colors.surface, borderRadius: BorderRadius.circular(AppRadius.lg)),
            child: SwitchListTile(
  activeThumbColor: AppColors.primary,
  title: const Text('Dark Mode'),
  value: darkMode,
  onChanged: (v) {
    setState(() => darkMode = v);
    _saveToggles();
    ThemeController.setDarkMode(v);
  },
),
          ),
          const SizedBox(height: 24),
          _SectionLabel(label: 'Routine'),
          Container(
            decoration: BoxDecoration(color: context.colors.surface, borderRadius: BorderRadius.circular(AppRadius.lg)),
            child: Column(
              children: [
                ListTile(
  leading: const Icon(Icons.edit_rounded, color: AppColors.primary),
  title: const Text('Edit Routine'),
  trailing: Icon(Icons.arrow_forward_ios_rounded, size: 16, color: context.colors.textMuted),
  onTap: () => Navigator.of(context).pushNamed(AppRoutes.routineBuilder, arguments: <ActivityModel>[]),
),
const Divider(height: 1),
ListTile(
  leading: const Icon(Icons.refresh_rounded, color: AppColors.primary),
  title: const Text('Change Template'),
  trailing: Icon(Icons.arrow_forward_ios_rounded, size: 16, color: context.colors.textMuted),
  onTap: () => Navigator.of(context).pushNamedAndRemoveUntil(AppRoutes.home, (route) => false, arguments: 0),
),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.logout_rounded, color: AppColors.streakFlame),
                  title: const Text('Log Out', style: TextStyle(color: AppColors.streakFlame)),
                  onTap: () async {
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
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionLabel extends StatelessWidget {
  final String label;
  const _SectionLabel({required this.label});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10, left: 4),
      child: Text(
        label,
        style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: context.colors.textMuted),
      ),
    );
  }
}