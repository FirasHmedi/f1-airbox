import React, { useEffect, useState } from 'react';
import {
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { FALLBACK_DRIVERS, FALLBACK_TEAMS } from '../utils/fallbackData';
import { DriverItem, TeamItem } from '../utils/types';

type ModalMode = 'drivers' | 'teams';

interface DriverSearchModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectDriver: (driver: DriverItem) => void;
    onSelectTeam: (team: TeamItem) => void;
    selectedDriver?: DriverItem;
    selectedTeam?: TeamItem;
    mode: ModalMode;
    otherSelectedDriver?: DriverItem;
}

const DriverTeamSearchModal: React.FC<DriverSearchModalProps> = ({
    visible,
    onClose,
    onSelectDriver,
    onSelectTeam,
    selectedDriver,
    selectedTeam,
    mode,
    otherSelectedDriver,
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredDrivers, setFilteredDrivers] = useState<DriverItem[]>(FALLBACK_DRIVERS);
    const [filteredTeams, setFilteredTeams] = useState<TeamItem[]>(FALLBACK_TEAMS);

    useEffect(() => {
        if (searchQuery.trim() === '') {
            // Filter out the other selected driver from the full list
            const availableDrivers = otherSelectedDriver
                ? FALLBACK_DRIVERS.filter(driver => driver.id !== otherSelectedDriver.id)
                : FALLBACK_DRIVERS;
            setFilteredDrivers(availableDrivers);
            setFilteredTeams(FALLBACK_TEAMS);
        } else {
            if (mode === 'drivers') {
                const filtered = FALLBACK_DRIVERS.filter(driver => {
                    const matchesSearch = driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        driver.team.toLowerCase().includes(searchQuery.toLowerCase());
                    const notOtherSelected = !otherSelectedDriver || driver.id !== otherSelectedDriver.id;
                    return matchesSearch && notOtherSelected;
                });
                setFilteredDrivers(filtered);
            } else {
                const filtered = FALLBACK_TEAMS.filter(team =>
                    team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (team.car && team.car.toLowerCase().includes(searchQuery.toLowerCase()))
                );
                setFilteredTeams(filtered);
            }
        }
    }, [searchQuery, mode, otherSelectedDriver]);

    const handleDriverSelect = (driver: DriverItem) => {
        onSelectDriver(driver);
        onClose();
    };

    const handleTeamSelect = (team: TeamItem) => {
        onSelectTeam(team);
        onClose();
    };

    const renderDriverItem = ({ item }: { item: DriverItem }) => (
        <TouchableOpacity
            style={[
                styles.driverItem,
                selectedDriver?.id === item.id && styles.selectedDriver
            ]}
            onPress={() => handleDriverSelect(item)}
        >
            <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{item.name}</Text>
                <Text style={styles.driverTeam}>{item.team}</Text>
            </View>
            <View style={styles.driverPoints}>
                <Text style={styles.pointsText}>{item.points} pts</Text>
            </View>
            {selectedDriver?.id === item.id && (
                <Text style={styles.checkmark}>✓</Text>
            )}
        </TouchableOpacity>
    );

    const renderTeamItem = ({ item }: { item: TeamItem }) => (
        <TouchableOpacity
            style={[
                styles.driverItem,
                selectedTeam?.id === item.id && styles.selectedDriver
            ]}
            onPress={() => handleTeamSelect(item)}
        >
            <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{item.name}</Text>
                <Text style={styles.driverTeam}>{item.car || 'F1 Car'}</Text>
            </View>
            <View style={styles.driverPoints}>
                <Text style={styles.pointsText}>{item.points} pts</Text>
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
                    <Text style={styles.title}>
                        {mode === 'drivers' ? 'Select Driver' : 'Select Team'}
                    </Text>
                    <View style={styles.placeholder} />
                </View>

                {/* Search Input */}
                <View style={styles.searchContainer}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder={mode === 'drivers' ? 'Search drivers...' : 'Search teams...'}
                        placeholderTextColor="#999"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        autoFocus
                    />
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
                    {/* Drivers/Teams List */}
                    {mode === 'drivers' ? (
                        <FlatList
                            data={filteredDrivers}
                            keyExtractor={(item) => item.id}
                            renderItem={renderDriverItem}
                            style={styles.driversList}
                            showsVerticalScrollIndicator={false}
                            scrollEnabled={false}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <Text style={styles.emptyText}>No drivers found</Text>
                                    <Text style={styles.emptySubtext}>Try a different search term</Text>
                                </View>
                            }
                        />
                    ) : (
                        <FlatList
                            data={filteredTeams}
                            keyExtractor={(item) => item.id}
                            renderItem={renderTeamItem}
                            style={styles.driversList}
                            showsVerticalScrollIndicator={false}
                            scrollEnabled={false}
                            ListEmptyComponent={
                                <View style={styles.emptyContainer}>
                                    <Text style={styles.emptyText}>No teams found</Text>
                                    <Text style={styles.emptySubtext}>Try a different search term</Text>
                                </View>
                            }
                        />
                    )}
                </ScrollView>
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
    searchContainer: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    scrollContainer: {
        flex: 1,
    },
    searchInput: {
        backgroundColor: '#333',
        color: '#FFF',
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 10,
        fontSize: 16,
    },
    driversList: {
        flex: 1,
    },
    driverItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    selectedDriver: {
        backgroundColor: '#FF0000',
    },
    driverInfo: {
        flex: 1,
    },
    driverName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    driverTeam: {
        color: '#BBB',
        fontSize: 14,
    },
    driverPoints: {
        marginRight: 10,
    },
    pointsText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    checkmark: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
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
    emptySubtext: {
        color: '#BBB',
        fontSize: 14,
    },
});

export default DriverTeamSearchModal;
