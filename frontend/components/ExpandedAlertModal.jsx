import React, { useState, useRef, useEffect } from "react";
import {View,Text,Modal,Image,TouchableOpacity,StyleSheet,} from "react-native";
import * as Speech from "expo-speech";
import { hp, wp } from "../helpers/common";
import Icon from "../assets/icons";
import { useLanguage } from "../contexts/LanguageContext";

const ExpandedAlertModal = ({ visible, alert, onClose }) => {
  
  const { language } = useLanguage(); 
  const [isPlaying, setIsPlaying] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);

  
  useEffect(() => {
    if (!visible) stopVoice();
  }, [visible]);

  const startVoice = () => {
    if (!alert) return;

    stopVoice(); // reset

    const message = `${alert.title}. ${alert.description}`;

    Speech.speak(message, {
      language,
      onDone: stopVoice,
      onStopped: stopVoice,
    });

    setIsPlaying(true);

    timerRef.current = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
  };

  const stopVoice = () => {
    Speech.stop();
    setIsPlaying(false);
    setSeconds(0);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" + s : s}`;
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Close */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Icon name="arrowLeft" size={20} />
          </TouchableOpacity>

          {!alert ? (
            <Text style={{ padding: 20 }}>Loading...</Text>
          ) : (
            <>
              <Image source={{ uri: alert.image_url }} style={styles.image} />

              <Text style={styles.title}>{alert.title}</Text>

              <View style={styles.tag}>
                <Text style={styles.tagText}>#{alert.tag || "public"}</Text>
              </View>

              <Text style={styles.desc}>{alert.description}</Text>

              {/* WhatsApp Voice UI */}
              <View style={styles.voicePlayer}>
                <TouchableOpacity
                  style={styles.playButton}
                  onPress={() => {
                    isPlaying ? stopVoice() : startVoice();
                  }}
                >
                  <Icon
                    name={isPlaying ? "video" : "video"}
                    size={28}
                    color="#fff"
                  />
                </TouchableOpacity>

                <View style={styles.waveformContainer}>
                  <View style={styles.waveBar} />
                  <View style={[styles.waveBar, { height: 12 }]} />
                  <View style={styles.waveBar} />

                  <Text style={styles.timer}>{formatTime(seconds)}</Text>
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ExpandedAlertModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: wp(90),
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingBottom: 20,
    overflow: "hidden",
  },
  closeBtn: {
    position: "absolute",
    right: 15,
    top: 15,
    zIndex: 10,
    backgroundColor: "#eee",
    padding: 8,
    borderRadius: 30,
  },
  image: {
    width: "100%",
    height: hp(30),
  },
  title: {
    fontSize: hp(2.5),
    marginTop: 12,
    fontWeight: "700",
    paddingHorizontal: 18,
  },
  tag: {
    backgroundColor: "#e8f2ff",
    alignSelf: "flex-start",
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginTop: 8,
    marginLeft: 18,
  },
  tagText: {
    color: "#2196F3",
    fontWeight: "600",
  },
  desc: {
    paddingHorizontal: 18,
    fontSize: hp(1.9),
    color: "#444",
    marginTop: 12,
    marginBottom: 10,
    lineHeight: 22,
  },

  // Voice Player
  voicePlayer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginTop: 10,
  },
  playButton: {
    width: 55,
    height: 55,
    backgroundColor: "#0b84ff",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 16,
    flex: 1,
  },
  waveBar: {
    width: 5,
    height: 20,
    backgroundColor: "#0b84ff",
    borderRadius: 4,
    marginHorizontal: 2,
  },
  timer: {
    marginLeft: 12,
    fontSize: hp(1.8),
    fontWeight: "700",
  },
});
