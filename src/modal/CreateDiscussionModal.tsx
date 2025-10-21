import ImageResizer from '@bam.tech/react-native-image-resizer';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'react-native-image-picker';
import { useUser } from '../contexts/UserContext';
import firebaseDiscussionsService from '../services/firebaseDiscussionsService';

interface CreateDiscussionModalProps {
  visible: boolean;
  onClose: () => void;
  onDiscussionCreated: () => void;
}

const CreateDiscussionModal: React.FC<CreateDiscussionModalProps> = ({
  visible,
  onClose,
  onDiscussionCreated,
}) => {
  const { currentUser } = useUser();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleImagePicker = () => {
    const options = {
      mediaType: 'photo' as const,
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
    };

    ImagePicker.launchImageLibrary(options, async response => {
      if (response.didCancel || response.errorMessage) {
        return;
      }

      if (response.assets && response.assets[0]) {
        const imageUri = response.assets[0].uri;

        try {
          // Compress image to less than 1MB
          const resizedImage = await ImageResizer.createResizedImage(
            imageUri!,
            800, // max width
            600, // max height
            'JPEG',
            80, // quality (0-100)
            0, // rotation
            undefined, // output path
            false, // keep metadata
            { mode: 'contain', onlyScaleDown: true }
          );

          setSelectedImage(resizedImage.uri);
        } catch (error) {
          console.error('Error resizing image:', error);
          Alert.alert('Error', 'Failed to process image');
        }
      }
    });
  };

  const handleCreateDiscussion = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (!currentUser) {
      Alert.alert('Error', 'You must be logged in to create a discussion');
      return;
    }

    setIsLoading(true);

    try {
      await firebaseDiscussionsService.createDiscussion(
        title.trim(),
        description.trim(),
        currentUser.id,
        currentUser.name || 'Anonymous',
        selectedImage || undefined
      );

      // Reset form
      setTitle('');
      setDescription('');
      setSelectedImage(null);

      onDiscussionCreated();
      onClose();
    } catch (error) {
      console.error('Error creating discussion:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Discussion</Text>
          <TouchableOpacity
            onPress={handleCreateDiscussion}
            style={[styles.postButton, isLoading && styles.postButtonDisabled]}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.postButtonText}>Post</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.titleInput}
              placeholder="Title"
              placeholderTextColor="#666"
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.descriptionInput}
              placeholder="Description"
              placeholderTextColor="#666"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              maxLength={500}
            />
          </View>

          {selectedImage && (
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: selectedImage }}
                style={styles.selectedImage}
              />
              <TouchableOpacity
                onPress={removeImage}
                style={styles.removeImageButton}
              >
                <MaterialIcons name="close" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            onPress={handleImagePicker}
            style={styles.imagePickerButton}
          >
            <MaterialIcons
              name="add-photo-alternate"
              size={24}
              color="#E10600"
            />
            <Text style={styles.imagePickerText}>
              {selectedImage ? 'Change Image' : 'Add Image'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  postButton: {
    backgroundColor: '#E10600',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postButtonDisabled: {
    backgroundColor: '#666',
  },
  postButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  titleInput: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
  },
  descriptionInput: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
    textAlignVertical: 'top',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  selectedImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
    borderStyle: 'dashed',
  },
  imagePickerText: {
    color: '#E10600',
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default CreateDiscussionModal;
