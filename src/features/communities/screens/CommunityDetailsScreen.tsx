import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Hash, Users, MessageCircle } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Button from '../../../components/Button';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';
type Props=NativeStackScreenProps<RootStackParamList,'CommunityDetails'>;
export default function CommunityDetailsScreen({route,navigation}:Props){
 const {colors}=useTheme(); const [joined,setJoined]=useState(true); const [tab,setTab]=useState<'Posts'|'Channels'|'Members'>('Posts'); const {communityName}=route.params;
 return <Screen style={styles.screen}>
 <Card style={styles.hero}><Avatar name={communityName} size={64} community/><Text style={[styles.title,{color:colors.text}]}>{communityName}</Text><Text style={{color:colors.textMuted,textAlign:'center'}}>A welcoming space to share ideas, learn, and connect.</Text><Text style={{color:colors.textMuted,fontSize:12}}>2,400 members · Public community</Text><Button title={joined?'Joined':'Join community'} onPress={()=>setJoined(!joined)} variant={joined?'secondary':'primary'}/></Card>
 <View style={styles.tabs}>{(['Posts','Channels','Members'] as const).map(x=><Pressable key={x} onPress={()=>setTab(x)} style={[styles.tab,{borderBottomColor:tab===x?colors.primary:'transparent'}]}><Text style={{color:tab===x?colors.primary:colors.textMuted,fontWeight:'700'}}>{x}</Text></Pressable>)}</View>
 {tab==='Posts'?<Card><Text style={{color:colors.text,fontWeight:'700'}}>Welcome to {communityName}!</Text><Text style={{color:colors.textMuted,marginTop:6,lineHeight:20}}>Share your questions, projects, and helpful resources with other members.</Text></Card>:tab==='Channels'?<Pressable onPress={()=>navigation.navigate('Channels',{communityId:route.params.communityId,communityName})}><Card style={styles.link}><Hash color={colors.primary}/><View style={{flex:1}}><Text style={{color:colors.text,fontWeight:'700'}}>Browse channels</Text><Text style={{color:colors.textMuted,fontSize:12}}>Open community conversations</Text></View><MessageCircle color={colors.textMuted}/></Card></Pressable>:<Card style={styles.link}><Users color={colors.primary}/><Text style={[styles.membersText,{color:colors.text}]}>Mika Santos, Daniel Cruz, Aly Reyes and 2,397 more</Text></Card>}
 </Screen>;
}
const styles=StyleSheet.create({screen:{gap:14},hero:{alignItems:'center',gap:10,paddingVertical:20},title:{fontSize:21,fontWeight:'700'},tabs:{flexDirection:'row',borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:'#888'},tab:{flex:1,alignItems:'center',paddingVertical:12,borderBottomWidth:2},link:{flexDirection:'row',alignItems:'center',gap:12},membersText:{flex:1,minWidth:0,flexWrap:'wrap',lineHeight:20}});