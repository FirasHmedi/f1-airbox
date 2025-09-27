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
import { LEGEND_DRIVERS } from '../utils/constants';

interface LegendDriver {
    id: string;
    legendFirstName: string;
    legendLastName: string;
    nbWdc: string;
    careerPoints: string;
    wins: string;
    podiums: string;
    poles: string;
    legendColor: string;
    legendImageUrl: any;
}

interface LegendDriverSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectDriver: (driver: LegendDriver) => void;
    selectedDriver?: LegendDriver;
}

const LegendDriverSelectionModal: React.FC<LegendDriverSelectionModalProps> = ({
    visible,
    onClose,
    onSelectDriver,
    selectedDriver,
}) => {
    const handleDriverSelect = (driver: LegendDriver) => {
        onSelectDriver(driver);
        onClose();
    };

    const renderDriverItem = ({ item }: { item: LegendDriver }) => (
        <TouchableOpacity
            style={[
                styles.driverItem,
                selectedDriver?.id === item.id && styles.selectedDriver
            ]}
            onPress={() => handleDriverSelect(item)}
        >
            <View style={styles.driverImageContainer}>
                <Image
                    source={item.legendImageUrl}
                    style={styles.driverImage}
                    resizeMode="cover"
                />
            </View>

            <View style={styles.driverInfo}>
                <Text style={styles.driverName}>
                    {item.legendFirstName} {item.legendLastName}
                </Text>
                <Text style={styles.driverStats}>
                    {item.nbWdc} WDC • {item.wins} Wins • {item.podiums} Podiums
                </Text>
                <Text style={styles.driverPoints}>
                    {item.careerPoints} Career Points
                </Text>
            </View>

            <View style={styles.driverBadge}>
                <Text style={styles.badgeText}>ULTRA</Text>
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
                    <Text style={styles.title}>Choose Legend Driver</Text>
                    <View style={styles.placeholder} />
                </View>

                {/* Description */}
                <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionText}>
                        Select which legend driver to display on your widget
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
                    {/* Legend Drivers List */}
                    <FlatList
                        data={LEGEND_DRIVERS}
                        keyExtractor={(item) => item.id}
                        renderItem={renderDriverItem}
                        style={styles.driversList}
                        showsVerticalScrollIndicator={false}
                        scrollEnabled={false}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No legend drivers found</Text>
                            </View>
                        }
                    />
                </ScrollView>

                {/* Footer Info */}
                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>
                        You can add multiple legend widgets with different drivers to your home screen.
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
    },
    driverImage: {
        width: '100%',
        height: '100%',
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
    driverStats: {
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

export default LegendDriverSelectionModal;
