import React from 'react';
import {
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { FALLBACK_DRIVERS } from '../utils/fallbackData';
import { DriverItem } from '../utils/types';

interface DriverSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectDriver: (driver: DriverItem) => void;
    selectedDriver?: DriverItem;
}

const DriverSelectionModal: React.FC<DriverSelectionModalProps> = ({
    visible,
    onClose,
    onSelectDriver,
    selectedDriver,
}) => {
    const handleDriverSelect = (driver: DriverItem) => {
        onSelectDriver(driver);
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
            <View style={styles.driverImageContainer}>
                <View style={styles.driverInitials}>
                    <Text style={styles.initialsText}>
                        {item.name.split(' ').map(n => n[0]).join('')}
                    </Text>
                </View>
            </View>

            <View style={styles.driverInfo}>
                <Text style={styles.driverName}>
                    {item.name}
                </Text>
                <Text style={styles.driverTeam}>
                    {item.team}
                </Text>
                <Text style={styles.driverPoints}>
                    {item.points} pts
                </Text>
            </View>

            <View style={styles.driverBadge}>
                <Text style={styles.badgeText}>F1</Text>
            </View>

            {selectedDriver?.id === item.id && (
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
                    <Text style={styles.title}>Choose Driver</Text>
                    <View style={styles.placeholder} />
                </View>

                {/* Description */}
                <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionText}>
                        Select which driver to display on your widget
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
                    {/* Drivers List */}
                    <FlatList
                        data={FALLBACK_DRIVERS}
                        keyExtractor={(item) => item.id}
                        renderItem={renderDriverItem}
                        style={styles.driversList}
                        showsVerticalScrollIndicator={false}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No drivers found</Text>
                            </View>
                        }
                    />
                </ScrollView>

                {/* Footer Info */}
                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>
                        You can add multiple driver widgets with different drivers to your home screen.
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
        position: 'relative',
    },
    selectedDriver: {
        backgroundColor: '#FF0000',
    },
    driverImageContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        marginRight: 15,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
    },
    driverInitials: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialsText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    driverInfo: {
        flex: 1,
    },
    driverName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    driverTeam: {
        color: '#BBB',
        fontSize: 14,
        marginBottom: 2,
    },
    driverPoints: {
        color: '#FF0000',
        fontSize: 13,
        fontWeight: 'bold',
    },
    driverBadge: {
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

export default DriverSelectionModal;
