import React from "react";
import { View, Text, Image, StyleSheet,Pressable } from "react-native";
import { StatusBar } from "expo-status-bar";
import ScreenWrapper from "../components/ScreenWrapper";
import { hp, wp } from "../helpers/common";
import { theme } from "../constants/theme";
import Button from "../components/Button";
import { useRouter } from "expo-router";

export default function Welcome() {
  const router = useRouter();

  return (
    <ScreenWrapper bg={theme.colors.background}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        
        <Image
          style={styles.welcomeImage}
          resizeMode="contain"
          source={require("../assets/images/welcome.png")}
        />

        <View style={styles.textContainer}>
          <Text style={styles.title}>goVector</Text>
          <Text style={styles.punchline}>Cut through the chatter.
Get local. Get real.</Text>
        </View>

        {/* FOOTER BUTTON */}
        <View style={styles.footer}>
          <Button 
            title="Get Started" 
            onPress={() => router.push('home')}
          />
        </View>
        {/* <View style={styles.bottomTextContainer}>
          <Text style={styles.loginText}>

            Already have an account!
            </Text> 
            <Pressable onPress={()=>router.push('login')}>
              <Text style={[styles.loginText,{color:theme.colors.primaryDark,fontWeight:theme.fonts.bold}]}>
                Login

              </Text>
            </Pressable>


        </View> */}

      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(4),
    paddingVertical: hp(9),
  },

  welcomeImage: {
    height: hp(45),
    width: wp(90),

  },

  textContainer: {
    alignItems: "center",
    gap: hp(1),
    marginTop: hp(-5),
  },

  title: {
    color: theme.colors.primary,
    fontSize: hp(4),
    fontWeight: theme.fonts.extraBold,
    letterSpacing: 1.1,
  },

  punchline: {
    fontSize: hp(2.1),
    color: theme.colors.textLight,
  },

  footer: {
    width: "100%",
    marginBottom: hp(5),
  },
  bottomTextContainer:{
    flexDirection:'row',
    justifyContent:'center',
    alignItems:'center',
    gap:5,
  },
  loginText:{
    textAlign:'center',
    color:theme.colors.text,
    fontSize: hp(2),

  },
});
