import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Send } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import MessageBubble from '../../../components/MessageBubble';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';
type Props=NativeStackScreenProps<RootStackParamList,'Chat'>;
type Message={id:string;text:string;mine:boolean;time:string};
export default function ChatScreen({route}:Props){
 const {colors}=useTheme();const [draft,setDraft]=useState('');const [messages,setMessages]=useState<Message[]>([
 {id:'1',text:route.params.kind==='channel'?'Welcome everyone! Share your thoughts here.':'Hey! How is your project going?',mine:false,time:'10:32'},
 {id:'2',text:'It is coming along nicely. I will share an update soon.',mine:true,time:'10:34'},
 {id:'3',text:'Looking forward to seeing it!',mine:false,time:'10:35'}]);
 const send=()=>{const text=draft.trim();if(!text)return;setMessages(old=>[...old,{id:String(Date.now()),text,mine:true,time:'Now'}]);setDraft('');};
 return <KeyboardAvoidingView style={{flex:1,backgroundColor:colors.background}} behavior={Platform.OS==='ios'?'padding':undefined}><Screen style={styles.screen}><FlatList data={messages} keyExtractor={x=>x.id} contentContainerStyle={styles.messages} renderItem={({item})=><MessageBubble message={item.text} time={item.time} mine={item.mine}/>}/><View style={[styles.composer,{backgroundColor:colors.surface,borderColor:colors.border}]}><TextInput value={draft} onChangeText={setDraft} placeholder="Write a message..." placeholderTextColor={colors.textMuted} multiline style={[styles.input,{color:colors.text}]}/><Pressable onPress={send} hitSlop={10} style={[styles.send,{backgroundColor:colors.primary}]}><Send color={colors.onPrimary} size={18}/></Pressable></View></Screen></KeyboardAvoidingView>;
}
const styles=StyleSheet.create({screen:{padding:12,paddingBottom:10},messages:{flexGrow:1,justifyContent:'flex-end',gap:10,paddingVertical:12},composer:{flexDirection:'row',alignItems:'center',borderWidth:1,borderRadius:14,paddingLeft:14,paddingRight:7,minHeight:52},input:{flex:1,maxHeight:100,fontSize:14,paddingVertical:10},send:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center'}});