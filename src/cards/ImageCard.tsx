import React from 'react';
import { Image, StyleSheet, TouchableOpacity } from 'react-native';

interface ImageCardProps {
    imageData: {
        imageUrl: any; // Changed to any to accept require() statements
    };
}

const ImageCard: React.FC<ImageCardProps> = ({ imageData }) => {
    return (
        <TouchableOpacity style={styles.card}>
            <Image
                source={imageData.imageUrl}
                style={styles.cardImage}
                resizeMode="cover"
            />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 15,
        overflow: 'hidden',
        height: 220,
    },
    cardImage: {
        width: '100%',
        height: "100%",
    },
});

export default ImageCard;
