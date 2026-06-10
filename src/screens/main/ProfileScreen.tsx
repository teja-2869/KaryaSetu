// KaryaSetu Profile Screen - Fully Functional
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, Modal, Switch, Linking, Platform, Image as RNImage } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context';
import { colors } from '../../theme';
import { borderRadius, shadows } from '../../theme/spacing';
import { runVerificationTests, VerificationReport, generateVerificationReportText } from '../../lib/verification';

// Try to import ImagePicker if available
let ImagePicker: any = null;
try {
  ImagePicker = require('expo-image-picker');
} catch (e) {
  // ImagePicker not available on web
}

export const ProfileScreen: React.FC = () => {
  const { user, logout, updateUser, notificationPrefs, updateNotificationPrefs, isCloudConnected, connectionError, retryConnection } = useAuth();
  
  // Cloud verification state
  const [verificationReport, setVerificationReport] = useState<VerificationReport | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  
  // Edit modals state
  const [showEditName, setShowEditName] = useState(false);
  const [showEditPhone, setShowEditPhone] = useState(false);
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  
  // Form state - synced with user
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  
  // Run verification on mount
  useEffect(() => {
    runVerification();
  }, []);
  
  const runVerification = async () => {
    setIsVerifying(true);
    try {
      const report = await runVerificationTests();
      setVerificationReport(report);
    } catch (error) {
      console.error('Verification failed:', error);
    } finally {
      setIsVerifying(false);
    }
  };
    if (user) {
      setNewName(user.name || '');
      setNewPhone(user.phone || '');
    }
  }, [user?.name, user?.phone]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => logout()
        },
      ]
    );
  };

  const handleSaveName = async () => {
    if (newName.trim()) {
      await updateUser({ name: newName.trim() });
      setShowEditName(false);
    }
  };

  const handleSavePhone = async () => {
    if (newPhone.trim().length === 10) {
      await updateUser({ phone: newPhone.trim() });
      setShowEditPhone(false);
    }
  };

  // Profile Photo Functions
  const pickImageFromGallery = async () => {
    setShowPhotoOptions(false);
    
    // Check if ImagePicker is available
    if (!ImagePicker) {
      // Fallback for web - use file input
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (event: any) => {
          const file = event.target?.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = async (e) => {
              const dataUrl = e.target?.result as string;
              await updateUser({ profilePhoto: dataUrl });
              Alert.alert('Success', 'Profile photo updated successfully!');
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
        return;
      }
      Alert.alert('Not Available', 'Image picker is not available on this platform.');
      return;
    }

    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please grant gallery access to upload a photo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets[0]) {
        const photoUri = result.assets[0].uri;
        await updateUser({ profilePhoto: photoUri });
        Alert.alert('Success', 'Profile photo updated successfully!');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePhotoWithCamera = async () => {
    setShowPhotoOptions(false);
    
    if (!ImagePicker) {
      Alert.alert('Not Available', 'Camera is not available on this platform.');
      return;
    }

    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please grant camera access to take a photo.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && result.assets[0]) {
        const photoUri = result.assets[0].uri;
        await updateUser({ profilePhoto: photoUri });
        Alert.alert('Success', 'Profile photo updated successfully!');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const removeProfilePhoto = async () => {
    setShowPhotoOptions(false);
    await updateUser({ profilePhoto: null });
    Alert.alert('Success', 'Profile photo removed.');
  };

  // Notification Toggle Handlers
  const handleDailyRemindersToggle = async (value: boolean) => {
    await updateNotificationPrefs({ dailyReminders: value });
  };

  const handleMorningReminderToggle = async (value: boolean) => {
    await updateNotificationPrefs({ morningReminder: value });
  };

  const handleEveningSummaryToggle = async (value: boolean) => {
    await updateNotificationPrefs({ eveningSummary: value });
  };

  // Account Links
  const openPrivacyPolicy = () => {
    const url = 'https://karyasetu.app/privacy';
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Privacy Policy', 'Your privacy is important to us. KaryaSetu collects only essential data to provide task management services. We never share your personal information with third parties.');
      }
    }).catch(() => {
      Alert.alert('Privacy Policy', 'Your privacy is important to us. KaryaSetu collects only essential data to provide task management services.');
    });
  };

  const openTermsConditions = () => {
    const url = 'https://karyasetu.app/terms';
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Terms & Conditions', 'By using KaryaSetu, you agree to use the app responsibly. Tasks and personal data are stored locally on your device.');
      }
    }).catch(() => {
      Alert.alert('Terms & Conditions', 'By using KaryaSetu, you agree to use the app responsibly.');
    });
  };

  const openContactSupport = () => {
    const email = 'support@karyasetu.app';
    Linking.canOpenURL(`mailto:${email}`).then(supported => {
      if (supported) {
        Linking.openURL(`mailto:${email}?subject=KaryaSetu Support Request`);
      } else {
        Alert.alert('Contact Support', 'Email us at support@karyasetu.app for any questions or feedback.');
      }
    }).catch(() => {
      Alert.alert('Contact Support', 'Email us at support@karyasetu.app');
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* Cloud Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Cloud Status</Text>
          
          <TouchableOpacity 
            style={styles.card}
            onPress={() => setShowVerification(true)}
          >
            <View style={styles.cloudStatusRow}>
              <View style={[
                styles.cloudStatusIcon, 
                { backgroundColor: isCloudConnected ? colors.success + '15' : colors.error + '15' }
              ]}>
                <Ionicons 
                  name={isCloudConnected ? "cloud-done" : "cloud-offline"} 
                  size={24} 
                  color={isCloudConnected ? colors.success : colors.error} 
                />
              </View>
              <View style={styles.cloudStatusInfo}>
                <Text style={styles.cloudStatusTitle}>
                  {isCloudConnected ? 'Connected to Cloud' : 'Cloud Disconnected'}
                </Text>
                <Text style={styles.cloudStatusSubtitle}>
                  {connectionError || 'Supabase Cloud Storage'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </View>
            
            {verificationReport && (
              <View style={styles.verificationSummary}>
                <View style={styles.verificationStat}>
                  <Text style={[styles.verificationStatValue, { color: colors.success }]}>
                    {verificationReport.summary.passed}
                  </Text>
                  <Text style={styles.verificationStatLabel}>Passed</Text>
                </View>
                <View style={styles.verificationStat}>
                  <Text style={[styles.verificationStatValue, { color: colors.error }]}>
                    {verificationReport.summary.failed}
                  </Text>
                  <Text style={styles.verificationStatLabel}>Failed</Text>
                </View>
                <View style={styles.verificationStat}>
                  <Text style={[styles.verificationStatValue, { color: colors.textTertiary }]}>
                    {verificationReport.summary.skipped}
                  </Text>
                  <Text style={styles.verificationStatLabel}>Skipped</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* SECTION 1: Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Personal Information</Text>
          
          <View style={styles.card}>
            {/* Profile Photo */}
            <TouchableOpacity 
              style={styles.profilePhotoRow}
              onPress={() => setShowPhotoOptions(true)}
            >
              <View style={styles.profilePhotoContainer}>
                <View style={styles.profilePhoto}>
                  {user?.profilePhoto ? (
                    <RNImage 
                      source={{ uri: user.profilePhoto }} 
                      style={styles.profilePhotoImage}
                    />
                  ) : (
                    <Text style={styles.profilePhotoText}>
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </Text>
                  )}
                </View>
                <View style={styles.photoEditBadge}>
                  <Ionicons name="camera" size={14} color={colors.textInverse} />
                </View>
              </View>
              <View style={styles.profilePhotoInfo}>
                <Text style={styles.profilePhotoLabel}>Profile Photo</Text>
                <Text style={styles.profilePhotoHint}>Tap to change your photo</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Full Name */}
            <TouchableOpacity 
              style={styles.infoRow}
              onPress={() => setShowEditName(true)}
            >
              <View style={styles.infoIconContainer}>
                <Ionicons name="person-outline" size={20} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>{user?.name || 'Not set'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Phone Number */}
            <TouchableOpacity 
              style={styles.infoRow}
              onPress={() => setShowEditPhone(true)}
            >
              <View style={styles.infoIconContainer}>
                <Ionicons name="call-outline" size={20} color={colors.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone Number</Text>
                <Text style={styles.infoValue}>+91 {user?.phone || 'Not set'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* SECTION 2: Edit Profile */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Edit Profile</Text>
          
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.editRow}
              onPress={() => setShowEditName(true)}
            >
              <View style={[styles.editIconContainer, { backgroundColor: colors.primary + '12' }]}>
                <Ionicons name="create-outline" size={20} color={colors.primary} />
              </View>
              <View style={styles.editContent}>
                <Text style={styles.editTitle}>Change Name</Text>
                <Text style={styles.editSubtitle}>Update your display name</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity 
              style={styles.editRow}
              onPress={() => setShowEditPhone(true)}
            >
              <View style={[styles.editIconContainer, { backgroundColor: colors.info + '12' }]}>
                <Ionicons name="phone-portrait-outline" size={20} color={colors.info} />
              </View>
              <View style={styles.editContent}>
                <Text style={styles.editTitle}>Change Phone Number</Text>
                <Text style={styles.editSubtitle}>Update your registered phone</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity 
              style={styles.editRow}
              onPress={() => setShowPhotoOptions(true)}
            >
              <View style={[styles.editIconContainer, { backgroundColor: colors.success + '12' }]}>
                <Ionicons name="image-outline" size={20} color={colors.success} />
              </View>
              <View style={styles.editContent}>
                <Text style={styles.editTitle}>Upload Profile Picture</Text>
                <Text style={styles.editSubtitle}>Choose from camera or gallery</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* SECTION 3: Notification Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Notification Preferences</Text>
          
          <View style={styles.card}>
            {/* Daily Reminders */}
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIcon, { backgroundColor: colors.primary + '12' }]}>
                  <Ionicons name="notifications-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.toggleContent}>
                  <Text style={styles.toggleTitle}>Daily Reminders</Text>
                  <Text style={styles.toggleSubtitle}>Get notified about due tasks</Text>
                </View>
              </View>
              <Switch
                value={notificationPrefs.dailyReminders}
                onValueChange={handleDailyRemindersToggle}
                trackColor={{ false: colors.border, true: colors.primary + '40' }}
                thumbColor={notificationPrefs.dailyReminders ? colors.primary : colors.surface}
                ios_backgroundColor={colors.border}
              />
            </View>

            <View style={styles.divider} />

            {/* Morning Reminder */}
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIcon, { backgroundColor: colors.warning + '12' }]}>
                  <Ionicons name="sunny-outline" size={20} color={colors.warning} />
                </View>
                <View style={styles.toggleContent}>
                  <Text style={styles.toggleTitle}>Morning Reminder</Text>
                  <Text style={styles.toggleSubtitle}>Start your day with a plan</Text>
                </View>
              </View>
              <Switch
                value={notificationPrefs.morningReminder}
                onValueChange={handleMorningReminderToggle}
                trackColor={{ false: colors.border, true: colors.primary + '40' }}
                thumbColor={notificationPrefs.morningReminder ? colors.primary : colors.surface}
                ios_backgroundColor={colors.border}
              />
            </View>

            <View style={styles.divider} />

            {/* Evening Summary */}
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIcon, { backgroundColor: colors.info + '12' }]}>
                  <Ionicons name="moon-outline" size={20} color={colors.info} />
                </View>
                <View style={styles.toggleContent}>
                  <Text style={styles.toggleTitle}>Evening Summary</Text>
                  <Text style={styles.toggleSubtitle}>Review your daily progress</Text>
                </View>
              </View>
              <Switch
                value={notificationPrefs.eveningSummary}
                onValueChange={handleEveningSummaryToggle}
                trackColor={{ false: colors.border, true: colors.primary + '40' }}
                thumbColor={notificationPrefs.eveningSummary ? colors.primary : colors.surface}
                ios_backgroundColor={colors.border}
              />
            </View>
          </View>
        </View>

        {/* SECTION 4: Account */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Account</Text>
          
          <View style={styles.card}>
            {/* Privacy Policy */}
            <TouchableOpacity style={styles.accountRow} onPress={openPrivacyPolicy}>
              <View style={[styles.accountIcon, { backgroundColor: colors.info + '12' }]}>
                <Ionicons name="shield-checkmark-outline" size={20} color={colors.info} />
              </View>
              <Text style={styles.accountTitle}>Privacy Policy</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Terms & Conditions */}
            <TouchableOpacity style={styles.accountRow} onPress={openTermsConditions}>
              <View style={[styles.accountIcon, { backgroundColor: colors.charcoal + '12' }]}>
                <Ionicons name="document-text-outline" size={20} color={colors.charcoal} />
              </View>
              <Text style={styles.accountTitle}>Terms & Conditions</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Contact Support */}
            <TouchableOpacity style={styles.accountRow} onPress={openContactSupport}>
              <View style={[styles.accountIcon, { backgroundColor: colors.success + '12' }]}>
                <Ionicons name="help-circle-outline" size={20} color={colors.success} />
              </View>
              <Text style={styles.accountTitle}>Contact Support</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Logout */}
            <TouchableOpacity style={styles.accountRow} onPress={handleLogout}>
              <View style={[styles.accountIcon, { backgroundColor: colors.error + '12' }]}>
                <Ionicons name="log-out-outline" size={20} color={colors.error} />
              </View>
              <Text style={[styles.accountTitle, { color: colors.error }]}>Logout</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>KaryaSetu</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Edit Name Modal */}
      <Modal
        visible={showEditName}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditName(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Name</Text>
              <TouchableOpacity onPress={() => setShowEditName(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Enter your new name</Text>
            <TextInput
              style={styles.modalInput}
              value={newName}
              onChangeText={setNewName}
              placeholder="Full Name"
              placeholderTextColor={colors.textTertiary}
              autoFocus
            />
            <TouchableOpacity 
              style={[styles.modalButton, !newName.trim() && styles.modalButtonDisabled]} 
              onPress={handleSaveName}
              disabled={!newName.trim()}
            >
              <Text style={styles.modalButtonText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Phone Modal */}
      <Modal
        visible={showEditPhone}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditPhone(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Phone Number</Text>
              <TouchableOpacity onPress={() => setShowEditPhone(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Enter your new phone number</Text>
            <View style={styles.phoneInputContainer}>
              <View style={styles.countryCodeBox}>
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <TextInput
                style={styles.phoneInput}
                value={newPhone}
                onChangeText={setNewPhone}
                placeholder="10-digit number"
                placeholderTextColor={colors.textTertiary}
                keyboardType="phone-pad"
                maxLength={10}
                autoFocus
              />
            </View>
            <TouchableOpacity 
              style={[styles.modalButton, newPhone.length !== 10 && styles.modalButtonDisabled]} 
              onPress={handleSavePhone}
              disabled={newPhone.length !== 10}
            >
              <Text style={styles.modalButtonText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Photo Options Modal */}
      <Modal
        visible={showPhotoOptions}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPhotoOptions(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.photoModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Profile Photo</Text>
              <TouchableOpacity onPress={() => setShowPhotoOptions(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.photoOptionRow}
              onPress={takePhotoWithCamera}
            >
              <View style={[styles.photoOptionIcon, { backgroundColor: colors.primary + '12' }]}>
                <Ionicons name="camera-outline" size={24} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.photoOptionTitle}>Take Photo</Text>
                <Text style={styles.photoOptionSubtitle}>Use camera to take a new photo</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.photoOptionRow}
              onPress={pickImageFromGallery}
            >
              <View style={[styles.photoOptionIcon, { backgroundColor: colors.success + '12' }]}>
                <Ionicons name="images-outline" size={24} color={colors.success} />
              </View>
              <View>
                <Text style={styles.photoOptionTitle}>Choose from Gallery</Text>
                <Text style={styles.photoOptionSubtitle}>Select an existing photo</Text>
              </View>
            </TouchableOpacity>

            {user?.profilePhoto && (
              <TouchableOpacity 
                style={styles.photoOptionRow}
                onPress={removeProfilePhoto}
              >
                <View style={[styles.photoOptionIcon, { backgroundColor: colors.error + '12' }]}>
                  <Ionicons name="trash-outline" size={24} color={colors.error} />
                </View>
                <View>
                  <Text style={[styles.photoOptionTitle, { color: colors.error }]}>Remove Photo</Text>
                  <Text style={styles.photoOptionSubtitle}>Use default avatar</Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Cloud Verification Modal */}
      <Modal
        visible={showVerification}
        animationType="slide"
        transparent
        onRequestClose={() => setShowVerification(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.verificationModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cloud Verification Report</Text>
              <TouchableOpacity onPress={() => setShowVerification(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.verificationScroll}>
              {verificationReport ? (
                <>
                  <View style={styles.verificationHeader}>
                    <View style={[
                      styles.verificationStatusBadge,
                      { backgroundColor: verificationReport.overallStatus === 'connected' ? colors.success + '15' : colors.error + '15' }
                    ]}>
                      <Ionicons 
                        name={verificationReport.overallStatus === 'connected' ? "checkmark-circle" : "alert-circle"} 
                        size={20} 
                        color={verificationReport.overallStatus === 'connected' ? colors.success : colors.error} 
                      />
                      <Text style={[
                        styles.verificationStatusText,
                        { color: verificationReport.overallStatus === 'connected' ? colors.success : colors.error }
                      ]}>
                        {verificationReport.overallStatus.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.verificationTimestamp}>
                      {new Date(verificationReport.timestamp).toLocaleString()}
                    </Text>
                  </View>

                  {verificationReport.results.map((result, index) => (
                    <View key={index} style={styles.verificationResultItem}>
                      <View style={styles.verificationResultHeader}>
                        <Ionicons 
                          name={
                            result.status === 'success' ? "checkmark-circle" :
                            result.status === 'failed' ? "close-circle" :
                            "ellipse-outline"
                          } 
                          size={20} 
                          color={
                            result.status === 'success' ? colors.success :
                            result.status === 'failed' ? colors.error :
                            colors.textTertiary
                          } 
                        />
                        <Text style={styles.verificationFeatureName}>{result.feature}</Text>
                      </View>
                      <Text style={styles.verificationMessage}>{result.message}</Text>
                      {result.details && (
                        <Text style={styles.verificationDetails}>{result.details}</Text>
                      )}
                    </View>
                  ))}
                </>
              ) : (
                <View style={styles.verificationLoading}>
                  <Ionicons name="sync" size={32} color={colors.primary} />
                  <Text style={styles.verificationLoadingText}>Running verification tests...</Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.verificationActions}>
              <TouchableOpacity 
                style={styles.reverifyButton}
                onPress={runVerification}
                disabled={isVerifying}
              >
                <Ionicons name="refresh" size={20} color={colors.textInverse} />
                <Text style={styles.reverifyButtonText}>
                  {isVerifying ? 'Verifying...' : 'Run Again'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.3,
  },

  // Cloud Status Section
  cloudStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  cloudStatusIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cloudStatusInfo: {
    flex: 1,
  },
  cloudStatusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  cloudStatusSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  verificationSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  verificationStat: {
    alignItems: 'center',
  },
  verificationStatValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  verificationStatLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 2,
  },

  // Verification Modal
  verificationModalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 40,
  },
  verificationScroll: {
    paddingHorizontal: 24,
    maxHeight: 500,
  },
  verificationHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  verificationStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  verificationStatusText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  verificationTimestamp: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  verificationResultItem: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  verificationResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  verificationFeatureName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: 10,
  },
  verificationMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  verificationDetails: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  verificationLoading: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  verificationLoadingText: {
    fontSize: 15,
    color: colors.textSecondary,
    marginTop: 12,
  },
  verificationActions: {
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  reverifyButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: borderRadius.lg,
    gap: 8,
  },
  reverifyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },

  // Sections
  section: {
    marginBottom: 28,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // Card
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    ...shadows.sm,
  },

  // Profile Photo Row
  profilePhotoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  profilePhotoContainer: {
    position: 'relative',
    marginRight: 16,
  },
  profilePhoto: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePhotoText: {
    fontSize: 26,
    fontWeight: '600',
    color: colors.textInverse,
  },
  profilePhotoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
  },
  photoEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.charcoal,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  profilePhotoInfo: {
    flex: 1,
  },
  profilePhotoLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  profilePhotoHint: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  // Info Row
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },

  // Edit Row
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  editIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  editContent: {
    flex: 1,
  },
  editTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  editSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  // Toggle Row
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  toggleIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  toggleContent: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  toggleSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  // Account Row
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  accountIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  accountTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 20,
  },

  // App Info
  appInfo: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  appName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  appVersion: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 4,
  },

  bottomPadding: {
    height: 40,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  modalInput: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: borderRadius.lg,
    padding: 16,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  modalButtonDisabled: {
    opacity: 0.5,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },

  // Phone Input
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  countryCodeBox: {
    backgroundColor: colors.surfaceSecondary,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: borderRadius.lg,
    marginRight: 12,
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  phoneInput: {
    flex: 1,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: borderRadius.lg,
    padding: 16,
    fontSize: 16,
    color: colors.textPrimary,
  },

  // Photo Modal
  photoModalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  photoOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  photoOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  photoOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  photoOptionSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});

export default ProfileScreen;
