// ignore_for_file: deprecated_member_use

import 'package:flutter/material.dart';
import '../theme/app_theme.dart';
import '../widgets/gradient_button.dart';
import '../widgets/fade_slide_in.dart';
import '../routes/app_routes.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  String? selectedGoal;

  final goals = const [
    {'title': 'Fitness', 'icon': Icons.fitness_center_rounded},
    {'title': 'Productivity', 'icon': Icons.menu_book_rounded},
    {'title': 'Mental Peace', 'icon': Icons.self_improvement_rounded},
    {'title': 'Mindfulness', 'icon': Icons.spa_rounded},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 32),
              ScaleIn(
                child: Container(
                  width: 64,
                  height: 64,
                  decoration: BoxDecoration(
                    gradient: AppGradients.sunrise,
                    borderRadius: BorderRadius.circular(20),
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.primary.withOpacity(0.25), 
                        blurRadius: 20, 
                        offset: const Offset(0, 10),
                      ),
                    ],
                  ),
                  child: const Icon(Icons.wb_sunny_rounded, color: Colors.white, size: 30),
                ),
              ),
              const SizedBox(height: 32),
              FadeSlideIn(
                delay: const Duration(milliseconds: 100),
                child: Text(
                  'Rise and shine,\nthe right way ☀️', 
                  style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                        fontWeight: FontWeight.w800,
                        letterSpacing: -1,
                        height: 1.25,
                      ),
                ),
              ),
              const SizedBox(height: 12),
              FadeSlideIn(
                delay: const Duration(milliseconds: 180),
                child: Text(
                  "What's your goal? We'll suggest a routine that fits.",
                  style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        color: context.colors.textMuted,
                        height: 1.4,
                      ),
                ),
              ),
              const SizedBox(height: 36),
              Expanded(
                child: GridView.builder(
                  itemCount: goals.length,
                  physics: const BouncingScrollPhysics(),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 16,
                    crossAxisSpacing: 16,
                    childAspectRatio: 1.15,
                  ),
                  itemBuilder: (context, index) {
                    final goal = goals[index];
                    final isSelected = selectedGoal == goal['title'];
                    return GestureDetector(
                      onTap: () => setState(() => selectedGoal = goal['title'] as String),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 250),
                        curve: Curves.fastOutSlowIn,
                        transform: Matrix4.identity()..scale(isSelected ? 1.02 : 1.0),
                        decoration: BoxDecoration(
                          gradient: isSelected ? AppGradients.sunrise : null,
                          color: isSelected ? null : context.colors.surface,
                          borderRadius: BorderRadius.circular(24),
                          border: Border.all(
                            color: isSelected ? Colors.transparent : context.colors.textMuted.withOpacity(0.12),
                            width: 2,
                          ),
                          boxShadow: [
                            if (isSelected)
                              BoxShadow(
                                color: AppColors.primary.withOpacity(0.3), 
                                blurRadius: 20, 
                                offset: const Offset(0, 8),
                              )
                            else
                              BoxShadow(
                                color: Colors.black.withOpacity(0.02),
                                blurRadius: 10,
                                offset: const Offset(0, 4),
                              ),
                          ],
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            AnimatedContainer(
                              duration: const Duration(milliseconds: 200),
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: isSelected ? Colors.white.withOpacity(0.18) : AppColors.primary.withOpacity(0.06),
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                goal['icon'] as IconData,
                                size: 28,
                                color: isSelected ? Colors.white : AppColors.primary,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Text(
                              goal['title'] as String,
                              style: TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w700,
                                letterSpacing: -0.2,
                                color: isSelected ? Colors.white : context.colors.textPrimary,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              Padding(
                padding: const EdgeInsets.only(bottom: 20),
                child: GradientButton(
                  label: 'Continue',
                  onPressed: selectedGoal == null ? null : () => Navigator.of(context).pushReplacementNamed(AppRoutes.home),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}