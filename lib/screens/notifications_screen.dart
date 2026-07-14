// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/fade_slide_in.dart';
import '../services/notification_service.dart';

class NotificationItem {
  final int id;
  final IconData icon;
  final String title;
  final String subtitle;
  final String time;
  final Gradient gradient;
  bool isRead;

  NotificationItem({
    required this.id,
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.time,
    required this.gradient,
    this.isRead = false,
  });
}

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  List<NotificationItem> notifications = [];
  bool isLoading = true;
  String? errorMessage;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  ({IconData icon, Gradient gradient}) _styleForType(String type) {
    switch (type) {
      case 'streak_milestone':
        return (icon: Icons.local_fire_department_rounded, gradient: AppGradients.sunriseDeep);
      case 'routine_complete':
        return (
          icon: Icons.emoji_events_rounded,
          gradient: const LinearGradient(colors: [Color(0xFFFFC96B), Color(0xFFFFE0A3)]),
        );
      case 'welcome':
        return (icon: Icons.wb_sunny_rounded, gradient: AppGradients.sunrise);
      default:
        return (icon: Icons.notifications_rounded, gradient: AppGradients.calm);
    }
  }

  String _formatTime(String createdAt) {
    final date = DateTime.parse(createdAt).toLocal();
    final now = DateTime.now();
    final diff = now.difference(date);

    if (diff.inDays == 0) {
      final hour = date.hour % 12 == 0 ? 12 : date.hour % 12;
      final minute = date.minute.toString().padLeft(2, '0');
      final period = date.hour >= 12 ? 'PM' : 'AM';
      return '$hour:$minute $period';
    } else if (diff.inDays == 1) {
      return 'Yesterday';
    } else {
      return '${diff.inDays} days ago';
    }
  }

  Future<void> _loadNotifications() async {
    setState(() {
      isLoading = true;
      errorMessage = null;
    });

    try {
      final result = await NotificationService.getNotifications();

      if (result['success'] == true) {
        final List<dynamic> data = result['notifications'];
        setState(() {
          notifications = data.map((n) {
            final style = _styleForType(n['type'] ?? 'general');
            return NotificationItem(
              id: n['id'],
              icon: style.icon,
              title: n['title'],
              subtitle: n['subtitle'] ?? '',
              time: _formatTime(n['created_at']),
              gradient: style.gradient,
              isRead: n['is_read'] ?? false,
            );
          }).toList();
          isLoading = false;
        });
      } else {
        setState(() {
          errorMessage = result['message'] ?? 'Failed to load notifications';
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

  Future<void> _markAllRead() async {
    setState(() {
      for (final n in notifications) {
        n.isRead = true;
      }
    });
    try {
      await NotificationService.markAllAsRead();
    } catch (_) {}
  }

  Future<void> _markRead(NotificationItem item) async {
    if (item.isRead) return;
    setState(() => item.isRead = true);
    try {
      await NotificationService.markAsRead(item.id);
    } catch (_) {}
  }

  Future<void> _dismiss(int index) async {
    final item = notifications[index];
    setState(() => notifications.removeAt(index));
    try {
      await NotificationService.deleteNotification(item.id);
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.transparent,
        centerTitle: true,
        title: Text(
          'Notifications',
          style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 8.0),
            child: TextButton(
              onPressed: _markAllRead,
              style: TextButton.styleFrom(
                foregroundColor: AppColors.primary,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              child: const Text('Mark all read', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
            ),
          ),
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
                        ElevatedButton(onPressed: _loadNotifications, child: const Text('Retry')),
                      ],
                    ),
                  ),
                )
              : notifications.isEmpty
                  ? Center(
                      child: Text(
                        'All caught up! ✨',
                        style: TextStyle(color: context.colors.textMuted, fontSize: 15, fontWeight: FontWeight.w500),
                      ),
                    )
                  : ListView.builder(
                      physics: const BouncingScrollPhysics(),
                      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                      itemCount: notifications.length,
                      itemBuilder: (context, index) {
                        final item = notifications[index];
                        return FadeSlideIn(
                          key: ValueKey(item.id),
                          delay: Duration(milliseconds: 50 * index),
                          child: Padding(
                            padding: const EdgeInsets.only(bottom: 12),
                            child: Dismissible(
                              key: ValueKey(item.id),
                              direction: DismissDirection.endToStart,
                              onDismissed: (_) => _dismiss(index),
                              background: Container(
                                alignment: Alignment.centerRight,
                                padding: const EdgeInsets.only(right: 24),
                                decoration: BoxDecoration(
                                  color: AppColors.streakFlame.withOpacity(0.9),
                                  borderRadius: BorderRadius.circular(24),
                                ),
                                child: const Icon(Icons.delete_sweep_rounded, color: Colors.white, size: 26),
                              ),
                              child: AnimatedContainer(
                                duration: const Duration(milliseconds: 200),
                                decoration: BoxDecoration(
                                  color: item.isRead ? context.colors.surface : AppColors.primary.withOpacity(0.04),
                                  borderRadius: BorderRadius.circular(24),
                                  border: Border.all(
                                    color: item.isRead ? context.colors.textMuted.withOpacity(0.08) : AppColors.primary.withOpacity(0.12),
                                    width: 1.5,
                                  ),
                                  boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.02), blurRadius: 10, offset: const Offset(0, 4))],
                                ),
                                child: Material(
                                  color: Colors.transparent,
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(24),
                                    onTap: () => _markRead(item),
                                    child: Padding(
                                      padding: const EdgeInsets.all(16),
                                      child: Row(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Container(
                                            width: 48,
                                            height: 48,
                                            decoration: BoxDecoration(
                                              gradient: item.gradient,
                                              borderRadius: BorderRadius.circular(16),
                                              boxShadow: [
                                                BoxShadow(
                                                  color: (item.gradient as LinearGradient).colors.first.withOpacity(0.25),
                                                  blurRadius: 10,
                                                  offset: const Offset(0, 4),
                                                )
                                              ],
                                            ),
                                            child: Icon(item.icon, color: Colors.white, size: 22),
                                          ),
                                          const SizedBox(width: 14),
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Row(
                                                  crossAxisAlignment: CrossAxisAlignment.center,
                                                  children: [
                                                    Expanded(
                                                      child: Text(
                                                        item.title,
                                                        style: TextStyle(
                                                          fontWeight: item.isRead ? FontWeight.w700 : FontWeight.w800,
                                                          fontSize: 14.5,
                                                          letterSpacing: -0.2,
                                                        ),
                                                      ),
                                                    ),
                                                    if (!item.isRead)
                                                      Container(
                                                        width: 7,
                                                        height: 7,
                                                        margin: const EdgeInsets.only(left: 8),
                                                        decoration: const BoxDecoration(color: AppColors.primary, shape: BoxShape.circle),
                                                      ),
                                                  ],
                                                ),
                                                const SizedBox(height: 4),
                                                Text(
                                                  item.subtitle,
                                                  style: TextStyle(
                                                    fontSize: 12.5,
                                                    color: item.isRead ? context.colors.textMuted : context.colors.textPrimary.withOpacity(0.8),
                                                    height: 1.35,
                                                    fontWeight: item.isRead ? FontWeight.w400 : FontWeight.w500,
                                                  ),
                                                ),
                                                const SizedBox(height: 8),
                                                Text(
                                                  item.time,
                                                  style: TextStyle(fontSize: 11, color: context.colors.textMuted.withOpacity(0.8), fontWeight: FontWeight.w600),
                                                ),
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        );
                      },
                    ),
    );
  }
}