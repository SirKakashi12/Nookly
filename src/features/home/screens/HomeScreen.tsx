import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, Search } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/types';
import Screen from '../../../components/Screen';
import PostCard, { type Post } from '../../../components/PostCard';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
const posts: Post[] = [
 {id:'1',author:'Mika Santos',community:'Design Circle',time:'18 min ago',content:'A small reminder to keep building, even when progress feels slow. What are you working on this week?',likes:24,comments:8},
 {id:'2',author:'Daniel Cruz',community:'Developers Hub',time:'1 hr ago',content:'Finally finished my first React Native screen. The little wins count. 🚀',likes:17,comments:5},
 {id:'3',author:'Aly Reyes',community:'Campus Life',time:'3 hrs ago',content:'Looking for people who enjoy learning new skills and sharing project ideas. Let’s connect!',likes:31,comments:12},
];
export default function HomeScreen(){
 const {colors}=useTheme();const navigation=useNavigation<NativeStackNavigationProp<RootStackParamList>>();
 return <Screen style={styles.screen}><View style={styles.top}><View><Text style={[styles.eyebrow,{color:colors.textMuted}]}>YOUR COMMUNITY SPACE</Text><Text style={[styles.heading,{color:colors.text}]}>Good evening</Text></View><View style={styles.topActions}><Pressable onPress={()=>navigation.navigate('Search')} hitSlop={10}><Search color={colors.text}/></Pressable><Pressable onPress={()=>navigation.navigate('Notifications')} hitSlop={10}><Bell color={colors.text}/></Pressable><Avatar name="JC Belocura" size={36}/></View></View><FlatList data={posts} keyExtractor={x=>x.id} renderItem={({item})=><PostCard post={item}/>} ItemSeparatorComponent={()=><View style={{height:12}}/>} showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}/></Screen>;
}
const styles=StyleSheet.create({screen:{paddingHorizontal:16,paddingTop:12,paddingBottom:0},top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:18},eyebrow:{fontSize:10,fontWeight:'700',letterSpacing:1},heading:{fontSize:23,fontWeight:'700',marginTop:3},topActions:{flexDirection:'row',alignItems:'center',gap:13},list:{paddingBottom:24}});