import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Bell, MessageCircle, Users } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';
import type { RootStackParamList } from '../../../navigation/types';
type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;
type NotificationItem = { id:string; actor_id:string; type:'message'|'comment'|'invitation'; created_at:string; is_read:boolean; post_id:string|null; conversation_id:string|null; invitation_id:string|null };
export default function NotificationsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [names, setNames] = useState<Record<string,string>>({});
  const [avatars, setAvatars] = useState<Record<string,string|null>>({});
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('notifications').select('id,actor_id,type,created_at,is_read,post_id,conversation_id,invitation_id').order('created_at',{ascending:false}).limit(50);
    if (!error && data) {
      setItems(data);
      const ids=[...new Set(data.map((item)=>item.actor_id))];
      if(ids.length){const {data:profiles}=await supabase.from('profiles').select('id,display_name,avatar_url').in('id',ids);setNames(Object.fromEntries((profiles??[]).map((p)=>[p.id,p.display_name])));setAvatars(Object.fromEntries((profiles??[]).map((p)=>[p.id,p.avatar_url])));}
    }
    setLoading(false);
  },[]);
  useFocusEffect(useCallback(()=>{let active=true;let channel:ReturnType<typeof supabase.channel>|undefined;void supabase.auth.getUser().then(({data:{user}})=>{if(!active||!user)return;channel=supabase.channel(`user:${user.id}`,{config:{private:true}}).on('broadcast',{event:'INSERT'},()=>{void load();}).on('broadcast',{event:'UPDATE'},()=>{void load();}).subscribe();});setLoading(true);void load();return()=>{active=false;if(channel)void supabase.removeChannel(channel);};},[load]));
  const markAllRead=async()=>{const {error}=await supabase.from('notifications').update({is_read:true}).eq('is_read',false);if(!error)setItems((current)=>current.map((item)=>({...item,is_read:true})));};
  const openNotification=async(item:NotificationItem)=>{
    if(!item.is_read){const {error}=await supabase.from('notifications').update({is_read:true}).eq('id',item.id);if(!error)setItems((current)=>current.map((entry)=>entry.id===item.id?{...entry,is_read:true}:entry));}
    if(item.type==='message'&&item.conversation_id){await supabase.from('notifications').update({is_read:true}).eq('conversation_id',item.conversation_id);navigation.navigate('Chat',{title:names[item.actor_id]??'Conversation',kind:'direct',conversationId:item.conversation_id});}
    else if(item.type==='invitation'&&item.invitation_id){const {data}=await supabase.from('community_invitations').select('community_id,communities(name)').eq('id',item.invitation_id).maybeSingle();const community=data?.communities as unknown as {name:string}|null;if(data)navigation.navigate('CommunityDetails',{communityId:data.community_id,communityName:community?.name??'Community'});}
    else if(item.type==='comment'&&item.post_id){navigation.navigate('Tabs',{screen:'Home'} as never);}
  };
  return <Screen style={styles.screen}>
    <View style={styles.headingRow}><Text style={[styles.heading,{color:colors.text}]}>Notifications</Text><Pressable onPress={()=>{void markAllRead();}}><Text style={{color:colors.primary,fontWeight:'700'}}>Mark all read</Text></Pressable></View>
    {loading?<ActivityIndicator color={colors.primary}/>:null}
    <FlatList data={items} keyExtractor={(item)=>item.id} ListEmptyComponent={!loading?<Text style={{color:colors.textMuted,textAlign:'center',marginTop:32}}>You&apos;re all caught up.</Text>:undefined}
      renderItem={({item})=><Pressable onPress={()=>{void openNotification(item);}}><Card style={[styles.row,!item.is_read&&{borderColor:colors.primary,borderWidth:1}]}><Avatar name={names[item.actor_id]??'Nookly member'} imageUrl={avatars[item.actor_id]} community={item.type==='invitation'}/><View style={styles.info}><Text style={[styles.body,{color:colors.text}]}><Text style={styles.bold}>{names[item.actor_id]??'A member'} </Text>{item.type==='comment'?'commented on your post.':item.type==='message'?'sent you a message.':'invited you to a community.'}</Text><Text style={{color:colors.textMuted,fontSize:11}}>{new Date(item.created_at).toLocaleString()}</Text></View>{item.type==='comment'?<MessageCircle color={colors.primary} size={19}/>:item.type==='invitation'?<Users color={colors.primary} size={19}/>:<Bell color={colors.textMuted} size={19}/>}</Card></Pressable>}
      ItemSeparatorComponent={()=> <View style={{height:9}}/>}/>
  </Screen>;
}
const styles=StyleSheet.create({screen:{gap:14},headingRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},heading:{fontSize:21,fontWeight:'700'},row:{flexDirection:'row',alignItems:'center',gap:11},info:{flex:1,gap:5},body:{fontSize:13,lineHeight:19},bold:{fontWeight:'700'}});
