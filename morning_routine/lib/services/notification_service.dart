import 'api_service.dart';
import 'auth_service.dart';

class NotificationService {
  static Future<Map<String, dynamic>> getNotifications() async {
    final token = await AuthService.getToken();
    return await ApiService.get('/notifications', token: token);
  }

  static Future<Map<String, dynamic>> createNotification(String title, String subtitle, String type) async {
    final token = await AuthService.getToken();
    return await ApiService.post('/notifications', {
      'title': title,
      'subtitle': subtitle,
      'type': type,
    }, token: token);
  }

  static Future<void> markAsRead(int id) async {
    final token = await AuthService.getToken();
    await ApiService.patch('/notifications/$id/read', token: token);
  }

  static Future<void> markAllAsRead() async {
    final token = await AuthService.getToken();
    await ApiService.patch('/notifications/read-all', token: token);
  }

  static Future<void> deleteNotification(int id) async {
    final token = await AuthService.getToken();
    await ApiService.delete('/notifications/$id', token: token);
  }
}