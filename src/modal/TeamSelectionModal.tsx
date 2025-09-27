import React from 'react';
import {
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { FALLBACK_TEAMS } from '../utils/fallbackData';
import { TeamItem } from '../utils/types';

interface TeamSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectTeam: (team: TeamItem) => void;
    selectedTeam?: TeamItem;
}

const TeamSelectionModal: React.FC<TeamSelectionModalProps> = ({
    visible,
    onClose,
    onSelectTeam,
    selectedTeam,
}) => {
    const handleTeamSelect = (team: TeamItem) => {
        onSelectTeam(team);
        onClose();
    };

    const renderTeamItem = ({ item }: { item: TeamItem }) => (
        <TouchableOpacity
            style={[
                styles.teamItem,
                selectedTeam?.id === item.id && styles.selectedTeam
            ]}
            onPress={() => handleTeamSelect(item)}
        >
            <View style={styles.teamImageContainer}>
                <View style={styles.teamInitials}>
                    <Text style={styles.initialsText}>
                        {item.name.split(' ').map(n => n[0]).join('')}
                    </Text>
                </View>
            </View>

            <View style={styles.teamInfo}>
                <Text style={styles.teamName}>
                    {item.name}
                </Text>
                <Text style={styles.teamCar}>
                    {item.car}
                </Text>
                <Text style={styles.teamPoints}>
                    {item.points} pts
                </Text>
            </View>

            <View style={styles.teamBadge}>
                <Text style={styles.badgeText}>F1</Text>
            </View>

            {selectedTeam?.id === item.id && (
                <Text style={styles.checkmark}>✓</Text>
            )}
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeText}>✕</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Choose Team</Text>
                    <View style={styles.placeholder} />
                </View>

                {/* Description */}
                <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionText}>
                        Select which team to display on your widget
                    </Text>
                </View>

                {/* Scrollable Content */}
                <ScrollView
                    style={styles.scrollContainer}
                    showsVerticalScrollIndicator={false}
                    onScroll={(event) => {
                        // Close modal when scrolled to top with negative velocity
                        const { contentOffset, velocity } = event.nativeEvent;
                        if (contentOffset.y < -50 && velocity && velocity.y < -500) {
                            onClose();
                        }
                    }}
                    scrollEventThrottle={16}
                >
                    {/* Teams List */}
                    <FlatList
                        data={FALLBACK_TEAMS}
                        keyExtractor={(item) => item.id}
                        renderItem={renderTeamItem}
                        style={styles.teamsList}
                        showsVerticalScrollIndicator={false}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No teams found</Text>
                            </View>
                        }
                    />
                </ScrollView>

                {/* Footer Info */}
                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>
                        You can add multiple team widgets with different teams to your home screen.
                    </Text>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1A1A',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    closeButton: {
        padding: 5,
    },
    closeText: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    title: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    placeholder: {
        width: 30,
    },
    descriptionContainer: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    descriptionText: {
        color: '#BBB',
        fontSize: 16,
        textAlign: 'center',
    },
    scrollContainer: {
        flex: 1,
    },
    teamsList: {
        flex: 1,
    },
    teamItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        position: 'relative',
    },
    selectedTeam: {
        backgroundColor: '#FF0000',
    },
    teamImageContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        marginRight: 15,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
    },
    teamInitials: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialsText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    teamInfo: {
        flex: 1,
    },
    teamName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    teamCar: {
        color: '#BBB',
        fontSize: 14,
        marginBottom: 2,
    },
    teamPoints: {
        color: '#FF0000',
        fontSize: 13,
        fontWeight: 'bold',
    },
    teamBadge: {
        backgroundColor: '#0066CA',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginRight: 10,
    },
    badgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    checkmark: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    footerContainer: {
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderTopWidth: 1,
        borderTopColor: '#333',
    },
    footerText: {
        color: '#AAA',
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
});

export default TeamSelectionModal;
