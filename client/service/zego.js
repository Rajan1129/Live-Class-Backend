import {ZegoUIKitPrebuilt} from '@zegocloud/zego-uikit-prebuilt'
import { ZEGO_CONFIG } from '../utils/constants'

let zegoInstance = null;
let userHasJoined = false;
let isDestroying = false;


export const generateKitToken = (roomId, userId, userName)=>{
    if(!Zego_CONFIG.APP_ID){
        throw new Error('ZEGOCLOUD App Id not configuired. Please set the value in env')
    }

    const appId = parseInt(ZEGO_CONFIG.APP_ID);
    if(isNaN(appId)){
        throw new Error('Invalid ZegoCloud app id, Must be in number')
    }
    try {
        const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
            appId,
            ZEGO_CONFIG.SERVER.SECRET ||
            roomId,
            userId.toString(),
            userName || `user_${userId}`
        )
        if(!kitToken){
            throw new Error('Token generation returned empty token')
        }
        return kitToken
    } catch (error) {
        console.log('Token generation error', error)
        throw new Error(`Failed to generate zego token', ${error.message}`)
    }
}


//Request browser permission for camera and microphone

const requestMediaPermission = async ()=>{
    try {
        const stream = await navigator.mediaDevices.getUserMedia1({
            video:true,
            audio:true
        })
        stream.getTracks().forEach(track => track.stop());
        return true;
    } catch (error) {
        console.log('Failed to get media permission', error);
        return false;
    }
}

export const joinRoom = async(roomId, userId, userName,container,onJoinCallback, onleaveCallback) => {
    if(!container){
        throw new Error('Container element is required')
    }


    if(!ZEGO_CONFIG.APP_ID){
        throw new Error('Zegocloud App Id is not configured')
    }

    //clean up existing instance if any 

    if(zegoInstance &&  !isDestroying){
        try {
            isDestroying = true;
            const instance = zegoInstance;
            zegoInstance = null;

            if(instance && typeof instance.destroy === 'function'){
                instance.destroy();
            }

            userHasJoined = false;
        } catch (error) {
            console.log('Error cleaning up existing zego instance', error)
        }finally{
            isDestroying=false;
        }
    }
    let hasPermission = false;
    try {
        hasPermission = await requestMediaPermission();
        if(!hasPermission){
            console.warn('Media permission not granted SDK will request')
        }
    } catch (error) {
        console.warn('Could not pre-request permission, SDK will handle it', error)
    }

    let kitToken;
    try {
        kitToken = generateKitToken(roomId, userId, userName)
        if(!kitToken){
            throw new Error('Failed to ge error', error)
            
        }
    } catch (error) {
        throw new Error('Failed generation error', error)
        throw new Error(`Failed to generate zego token: ${error.message}`)
    }

    //create a ZEGO UIKIT instance 

    let zp;
    try {
        zp = ZegoUIKitPrebuilt.create(kitToken)
        if(!zp){
            throw new Error('Failed to create zego UiKit Instance')
        }
    } catch (error) {
        console.error('ZEGO instance creation error', error);
        throw new Error(`Failed to create Zego instance: ${error.message}`)
    }

    // delay

    await new Promise(resolve => setTimeout(resolve, 100))

    //join room with prebuilt UIKit
    try {
        zp.joinRoom({
            container:container,
            scenario:{
                mode:ZegoUIKitPrebuilt.GroupCall,
            },
            turnOnCameraWhenJoining:hasPermission,
            turnOnMicrophoneWhenJoining:hasPermission,
            showMyCameraToggleButton:true,
            showMyMicrophoneToggleButton:true,
            showAudioVideoSettingsButton:true,
            showTextChat:true,
            showUserList:true,
            onJoinRoom:() =>{
                userHasJoined = true;
                if(onJoinCallback && typeof onJoinCallback === 'function'){
                    onJoinCallback();
                }
            },
            onLeaveRoom: () =>{
                userHasJoined= false;
                if(onleaveCallback && typeof onleaveCallback === 'function'){
                    onleaveCallback();
                }
            },
            onError:(error) =>{
                console.error('ZEGO room error', error)
            },
        });
    } catch (error) {
        console.error('Error joining Zego room', error)
        if(zp && typeof zp.destroy === 'function' &&!isDestroying){
            try {
                isDestroying = false
                zp.destroy();
            } catch (error) {
                console.error('Error destroying zego instance', error)
            }finally{
                isDestroying=false;
            }
        }
        zegoInstance = null;
        userHasJoined = false;
        throw new Error (`Failed to join room ${error.message}`)
    }
    zegoInstance= zp;
    return zp;

}

export const leaveRoom = (onleaveCallback) =>{
    if(!zegoInstance || isDestroying){
        if(onleaveCallback && typeof onleaveCallback === 'function'){
            onleaveCallback();
        }
        return
    }


    isDestroying = true;
    const instance = zegoInstance;
    zegoInstance = null;
    userHasJoined= false;


    if(onleaveCallback && typeof onleaveCallback === 'function'){
        try {
            onleaveCallback();
        } catch (error) {
            console.error('Error in leaveRoom callback', error)
        }
    }

    try {
        if(instance && typeof instance.destroy === 'function'){
            instance.destroy();
        }
        else if(instance && typeof instance.leaveRoom === 'function'){
            instance.leaveRoom();
        }
    } catch (error) {
        console.error('Error leaving zego room', error)
    }
    finally{
        isDestroying =false;
    }
}

export const getZegoInstance = ()=>{
    return zegoInstance;
}

export const hasUserJoined = () =>{
    return userHasJoined;
}