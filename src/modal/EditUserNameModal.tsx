import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface EditUserNameModalProps {
  visible: boolean;
  onClose: () => void;
  currentUserName: string;
  onSave: (newName: string) => Promise<void>;
}

const EditUserNameModal: React.FC<EditUserNameModalProps> = ({
  visible,
  onClose,
  currentUserName,
  onSave,
}) => {
  const [userName, setUserName] = useState(currentUserName);
  const [isSaving, setIsSaving] = useState(false);

  // Update local state when modal opens or currentUserName changes
  useEffect(() => {
    if (visible) {
      setUserName(currentUserName);
    }
  }, [visible, currentUserName]);

  const handleSave = async () => {
    const trimmedName = userName.trim();
    if (trimmedName.length === 0) {
      return; // Don't save empty names
    }

    if (trimmedName === currentUserName) {
      onClose(); // No change, just close
      return;
    }

    try {
      setIsSaving(true);
      await onSave(trimmedName);
      onClose();
    } catch (error) {
      console.error('Failed to save user name:', error);
      // Error handling - could show an alert here if needed
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setUserName(currentUserName); // Reset to original
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit User Name</Text>
            <TouchableOpacity style={styles.closeButton} onPress={handleCancel}>
              <MaterialIcons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Input Section */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>User Name</Text>
            <TextInput
              style={styles.textInput}
              value={userName}
              onChangeText={setUserName}
              placeholder="Enter your name"
              placeholderTextColor="#666"
              maxLength={20}
              autoFocus={true}
              autoCapitalize="words"
              autoCorrect={false}
            />
            <Text style={styles.characterCount}>
              {userName.length}/20 characters
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}
              disabled={isSaving}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.saveButton,
                (userName.trim().length === 0 || isSaving) &&
                  styles.saveButtonDisabled,
              ]}
              onPress={handleSave}
              disabled={userName.trim().length === 0 || isSaving}
            >
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  inputSection: {
    marginBottom: 20,
  },
  inputLabel: {
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#3a3a3a',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
    minHeight: 48,
  },
  characterCount: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#2a2a2a',
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#FFD700',
  },
  saveButtonDisabled: {
    backgroundColor: '#2a2a2a',
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EditUserNameModal;
