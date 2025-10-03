
import React, { FC } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, Dimensions, StatusBar } from 'react-native';
import PagerView from 'react-native-pager-view';
import { Colors, Spacing, Radii, FontSizes } from '../theme';

interface OnboardingSlide {
  id: number;
  title: string;
  description: string;
}

const slides: OnboardingSlide[] = [
  {
    id: 1,
    title: 'Cut Through the Noise. Get the Signal.',
    description: 'HeadsUp finds the updates that matter to you, from any source.',
  },
  {
    id: 2,
    title: 'Your Alerts, Powered by AI.',
    description: 'Our AI analyzes and summarizes information so you get a clear, concise alert.',
  },
  {
    id: 3,
    title: 'Stay on Top. Never Miss a Thing.',
    description: 'From job listings to market trends, HeadsUp watches so you don’t have to.',
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  pagerView: {
    flex: 1,
  },
  page: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.large,
  },
  imagePlaceholder: {
    width: Dimensions.get('window').width * 0.8,
    height: Dimensions.get('window').height * 0.4,
    marginBottom: Spacing.large,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Radii.medium,
  },
  placeholderText: {
    fontSize: FontSizes.body,
    color: Colors.placeholder,
  },
  title: {
    fontSize: FontSizes.h1,
    fontWeight: 'bold',
    textAlign: 'center',
    color: Colors.text,
    marginBottom: Spacing.medium,
  },
  description: {
    fontSize: FontSizes.body,
    textAlign: 'center',
    color: Colors.textSecondary,
    paddingHorizontal: Spacing.large,
  },
  skipButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
  },
  skipText: {
    fontSize: FontSizes.body,
    color: Colors.textSecondary,
  },
  buttonContainer: {
    padding: Spacing.large,
    alignItems: 'center',
  },
  doneButton: {
    backgroundColor: Colors.primary,
    width: '100%',
    paddingVertical: Spacing.medium,
    borderRadius: Radii.medium,
    alignItems: 'center',
  },
  doneText: {
    fontSize: FontSizes.button,
    color: Colors.white,
    fontWeight: 'bold',
  },
});

const Onboarding: FC<{ onSkip: () => void; onDone: () => void }> = ({ onSkip, onDone }) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle='light-content' />
      <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <PagerView style={styles.pagerView} initialPage={0}>
        {slides.map(slide => (
          <View key={slide.id} style={styles.page}>
            <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>Visual Placeholder</Text>
            </View>
            <Text style={styles.title}>{slide.title}</Text>
            <Text style={styles.description}>{slide.description}</Text>
          </View>
        ))}
      </PagerView>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.doneButton} onPress={onDone}>
          <Text style={styles.doneText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Onboarding;