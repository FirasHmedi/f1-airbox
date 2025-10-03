import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface PrivacyPolicyModalProps {
  visible: boolean;
  onClose: () => void;
}

const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  visible,
  onClose,
}) => {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Privacy Policy</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
        >
          <Text style={styles.contentText}>
            Pitlane Widgets - Privacy Policy{'\n\n'}
            Pitlane Widgets is an unofficial Android app and is not associated
            in any way with the Formula 1 companies. F1, FORMULA ONE, FORMULA 1,
            FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks are
            trade marks of Formula One Licensing BV.{'\n\n'}
            Pitlane Widgets is a fan-made Android application. Live data is used
            for non-commercial, fair use. All live data is available free of
            charge.
            {'\n\n'}
            All product, teams and company names are trademarks™ or registered®
            trademarks of their respective holders. Use of them does not imply
            any affiliation with or endorsement by them.
            {'\n\n'}
            Any product names, logos, brands, and other trademarks or images
            featured or referred to within the app are the property of their
            respective trademark holders. These trademark holders are not
            affiliated with Pitlane Widgets. They do not sponsor or endorse
            Pitlane Widgets.
            {'\n\n'}
            Data Collection & Privacy{'\n'}
            The app does not collect or store any user data or information.
            {'\n\n'}
            Third-Party Services{'\n'}
            No third parties are used to collect or store data or analytics, and
            no services that may be used to identify or track you are used in
            this offering. No other services get access to the app or your data.
            {'\n\n'}
            Personal Information{'\n'}
            This app does not ask for any information that can be used to
            identify you.{'\n\n'}
            Additional Information{'\n'}
            This privacy policy is designed to be transparent about our data
            practices. We believe in user privacy and have designed our app to
            minimize data collection while providing the best possible
            experience.{'\n\n'}
            If you have any questions or concerns about this privacy policy,
            please don't hesitate to contact us. We are committed to addressing
            any privacy-related inquiries promptly and thoroughly.
            {'\n\n'}
            Updates to This Policy{'\n'}
            We may update this privacy policy from time to time. When we do, we
            will notify users through the app or other appropriate means.
            Continued use of the app after any changes constitutes acceptance of
            the updated policy.{'\n\n'}
            Last updated: Octobre 2025{'\n'}
            Contact: For questions about this Privacy Policy, please contact us
            at fwidgi@gmail.com
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    flex: 0, // Don't let header grow
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  contentText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#cccccc',
    paddingVertical: 20,
  },
});

export default PrivacyPolicyModal;
