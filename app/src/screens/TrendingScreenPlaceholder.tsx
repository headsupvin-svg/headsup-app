import React, { FC } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Feather';
import { Spacing, Radii, FontSizes, Colors } from '../theme';

type TrendingScreenProps = StackScreenProps<any, 'Trending'>;

const mockTrends = [
    { id: 1, topic: 'AI Chip Shortage', count: 120, tag: 'Technology', icon: 'cpu' },
    { id: 2, topic: 'Bitcoin ETF Approvals', count: 95, tag: 'Finance', icon: 'dollar-sign' },
    { id: 3, topic: 'SpaceX Starship Orbital Test', count: 88, tag: 'Space', icon: 'send' },
    { id: 4, topic: 'US Election Polling Swings', count: 72, tag: 'Politics', icon: 'flag' },
    { id: 5, topic: 'New FDA Drug Trials', count: 55, tag: 'Health', icon: 'activity' },
];

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.medium,
        paddingVertical: Spacing.large,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        backgroundColor: Colors.background,
    },
    iconButton: { padding: Spacing.small },
    headerTitle: { fontSize: FontSizes.h2, fontWeight: 'bold', color: Colors.text },
    container: {
        padding: Spacing.large,
    },
    subHeader: {
        fontSize: FontSizes.body,
        color: Colors.textSecondary,
        marginBottom: Spacing.large,
        textAlign: 'center',
    },
    trendCard: {
        backgroundColor: Colors.card,
        padding: Spacing.large,
        borderRadius: Radii.medium,
        marginBottom: Spacing.medium,
        borderLeftWidth: 4,
        borderLeftColor: Colors.primary,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.medium,
    },
    cardTag: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.textSecondary,
        backgroundColor: Colors.border,
        paddingHorizontal: Spacing.small,
        paddingVertical: 2,
        borderRadius: Radii.small,
    },
    cardTopic: {
        fontSize: FontSizes.h2,
        color: Colors.text,
        fontWeight: 'bold',
        marginBottom: Spacing.medium,
    },
    cardCount: {
        fontSize: FontSizes.bodySecondary,
        color: Colors.textSecondary,
        marginBottom: Spacing.medium,
    },
    trackButton: {
        backgroundColor: Colors.accent,
        paddingVertical: Spacing.small,
        borderRadius: Radii.small,
        width: 120,
        alignItems: 'center',
        alignSelf: 'flex-end',
    },
    trackButtonText: {
        fontSize: FontSizes.button,
        fontWeight: 'bold',
        color: Colors.white,
    },
});

const TrendCard: FC<any> = ({ item }) => (
    <TouchableOpacity style={styles.trendCard}>
        <View style={styles.cardHeader}>
            <Icon name={item.icon} size={24} color={Colors.primary} />
            <Text style={styles.cardTag}>{item.tag}</Text>
        </View>
        <Text style={styles.cardTopic}>{item.topic}</Text>
        <Text style={styles.cardCount}>{item.count}+ people are tracking this.</Text>
        <TouchableOpacity style={styles.trackButton}>
            <Text style={styles.trackButtonText}>Track Topic</Text>
        </TouchableOpacity>
    </TouchableOpacity>
);

const TrendingScreenPlaceholder: FC<TrendingScreenProps> = ({ navigation }) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle='light-content' />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Icon name="arrow-left" size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Trending Topics</Text>
                <View style={styles.iconButton} />
            </View>
            
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.subHeader}>See what the HeadsUp community is monitoring right now.</Text>
                
                {mockTrends.map((item) => (
                    <TrendCard key={item.id} item={item} />
                ))}

            </ScrollView>
        </SafeAreaView>
    );
};

export default TrendingScreenPlaceholder;