import 'api_service.dart';
import 'auth_service.dart';

class SettingsService {
  static Future<Map<String, dynamic>> getSettings() async {
    final token = await AuthService.getToken();
    return await ApiService.get('/settings', token: token);
  }

  static Future<Map<String, dynamic>> updateSettings({
    required bool reminderEnabled,
    required bool soundEnabled,
    required bool darkMode,
  }) async {
    final token = await AuthService.getToken();
    return await ApiService.put('/settings', {
      'reminderEnabled': reminderEnabled,
      'soundEnabled': soundEnabled,
      'darkMode': darkMode,
    }, token: token);
  }

  static Future<Map<String, dynamic>> updateWakeTime(String wakeTime) async {
    final token = await AuthService.getToken();
    return await ApiService.put('/settings/wake-time', {
      'wakeTime': wakeTime,
    }, token: token);
  }
}