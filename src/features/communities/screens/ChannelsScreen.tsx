import { Pressable, StyleSheet, Text } from 'react-native';
import { Hash, ChevronRight } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import { useTheme } from '../../../theme';
import type { RootStackParamList } from '../../../navigation/types';
type Props=NativeStackScreenProps<RootStackParamList,'Channels'>;
const channels=[{id:'1',name:'general',topic:'General conversation for everyone'},{id:'2',name:'introductions',topic:'Say hello and meet the community'},{id:'3',name:'resources',topic:'Share useful links and learning materials'},{id:'4',name:'showcase',topic:'Share what you are building'}];
export default function ChannelsScreen({navigation}:Props){const {colors}=useTheme();return <Screen style={styles.screen}><Text style={[styles.heading,{color:colors.text}]}>Text channels</Text><Text style={{color:colors.textMuted,fontSize:12}}>Choose a channel to join the conversation.</Text>{channels.map(channel=><Pressable key={channel.id} onPress={()=>navigation.navigate('Chat',{title:'#'+channel.name,kind:'channel'})}><Card style={styles.row}><Hash color={colors.primary} size={20}/><Text style={[styles.name,{color:colors.text}]}>{channel.name}{'\n'}<Text style={{color:colors.textMuted,fontSize:12,fontWeight:'400'}}>{channel.topic}</Text></Text><ChevronRight color={colors.textMuted} size={18}/></Card></Pressable>)}</Screen>}
const styles=StyleSheet.create({screen:{gap:10},heading:{fontSize:21,fontWeight:'700'},row:{flexDirection:'row',alignItems:'center',gap:12},name:{flex:1,fontSize:14,fontWeight:'700',lineHeight:21}});