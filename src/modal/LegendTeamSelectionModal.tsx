import React from 'react';
import {
    FlatList,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { LEGEND_TEAMS } from '../utils/constants';

interface LegendTeam {
    id: string;
    legendTeamName: string;
    nbWdc: string;
    nbWcc: string;
    wins: string;
    podiums: string;
    poles: string;
    legendTeamColor: string;
    legendTeamImageUrl: any;
}

interface LegendTeamSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectTeam: (team: LegendTeam) => void;
    selectedTeam?: LegendTeam;
}

const LegendTeamSelectionModal: React.FC<LegendTeamSelectionModalProps> = ({
    visible,
    onClose,
    onSelectTeam,
    selectedTeam,
}) => {
    const handleTeamSelect = (team: LegendTeam) => {
        onSelectTeam(team);
        onClose();
    };

    const renderTeamItem = ({ item }: { item: LegendTeam }) => (
        <TouchableOpacity
            style={[
                styles.teamItem,
                selectedTeam?.id === item.id && styles.selectedTeam
            ]}
            onPress={() => handleTeamSelect(item)}
        >
            <View style={styles.teamImageContainer}>
                <Image
                    source={item.legendTeamImageUrl}
                    style={styles.teamImage}
                    resizeMode="cover"
                />
            </View>

            <View style={styles.teamInfo}>
                <Text style={styles.teamName}>
                    {item.legendTeamName}
                </Text>
                <Text style={styles.teamStats}>
                    {item.nbWdc} WDC • {item.nbWcc} WCC • {item.wins} Wins
                </Text>
                <Text style={styles.teamPoints}>
                    {item.podiums} Podiums • {item.poles} Poles
                </Text>
            </View>

            <View style={styles.teamBadge}>
                <Text style={styles.badgeText}>ULTRA</Text>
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
                    <Text style={styles.title}>Choose Legend Team</Text>
                    <View style={styles.placeholder} />
                </View>

                {/* Description */}
                <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionText}>
                        Select which legend team to display on your widget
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
                    {/* Legend Teams List */}
                    <FlatList
                        data={LEGEND_TEAMS}
                        keyExtractor={(item) => item.id}
                        renderItem={renderTeamItem}
                        style={styles.teamsList}
                        showsVerticalScrollIndicator={false}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No legend teams found</Text>
                            </View>
                        }
                    />
                </ScrollView>

                {/* Footer Info */}
                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>
                        You can add multiple legend team widgets with different teams to your home screen.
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
    },
    teamImage: {
        width: '100%',
        height: '100%',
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
    teamStats: {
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
        backgroundColor: '#FF0000',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        transform: [{ rotate: '45deg' }],
        position: 'absolute',
        top: 10,
        right: 10,
        width: 30,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeText: {
        color: '#FFF',
        fontSize: 8,
        fontWeight: 'bold',
        transform: [{ rotate: '-45deg' }],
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

export default LegendTeamSelectionModal;
