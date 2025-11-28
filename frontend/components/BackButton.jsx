import { StyleSheet, Text, View,Pressable } from 'react-native'
import React from 'react'
import Icon from '../assets/icons'
import { theme } from "../constants/theme";

const BackButton = ({size=26,router}) => {
  return (
    <Pressable onPress={()=>router.back()} style={styles.button}>
        
        <Icon name='arrowLeft' strokewidth={2.5} size={size} color={theme.colors.text}></Icon>
    </Pressable>
  )
}

export default BackButton

const styles = StyleSheet.create({
    button:{
        alignSelf:'flex-start',
        padding:5,
        borderRadius:theme.radius.sm,
        backgroundColor:'rgba(0,0,0,0.08)'
        
    }
})