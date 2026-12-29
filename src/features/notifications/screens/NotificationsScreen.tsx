import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Bell, Heart, MessageCircle, Users } from 'lucide-react-native';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
const items = [
 { id:'1', name:'Mika Santos', text:'liked your post.', time:'12 min ago', kind:'like' },
 { id:'2', name:'Daniel Cruz', text:'commented: “This is a great idea!”', time:'1 hr ago', kind:'comment' },
 { id:'3', name:'Design Circle', text:'invited you to join the community.', time:'3 hrs ago', kind:'community' },
 { id:'4', name:'Aly Reyes', text:'started following you.', time:'Yesterday', kind:'follow' },
];
export default function NotificationsScreen() {
 const { colors } = useTheme();
 return <Screen style={styles.screen}><Text style={[styles.heading,{color:colors.text}]}>Today and earlier</Text>
 <FlatList data={items} keyExtractor={x=>x.id} renderItem={({item})=><Card style={styles.row}><Avatar name={item.name} community={item.kind==='community'}/><View style={styles.info}><Text style={[styles.body,{color:colors.text}]}><Text style={styles.bold}>{item.name} </Text>{item.text}</Text><Text style={{color:colors.textMuted,fontSize:11}}>{item.time}</Text></View>{item.kind==='like'?<Heart color={colors.accent} size={19}/>:item.kind==='comment'?<MessageCircle color={colors.primary} size={19}/>:item.kind==='community'?<Users color={colors.primary} size={19}/>:<Bell color={colors.textMuted} size={19}/>}</Card>} ItemSeparatorComponent={()=><View style={{height:9}}/>}/>
 </Screen>;
}
const styles=StyleSheet.create({screen:{gap:14},heading:{fontSize:14,fontWeight:'700'},row:{flexDirection:'row',alignItems:'center',gap:11},info:{flex:1,gap:5},body:{fontSize:13,lineHeight:19},bold:{fontWeight:'700'}});