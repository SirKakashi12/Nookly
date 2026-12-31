import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { useTheme } from '../../../theme';
import { supabase } from '../../../services/supabase';

export default function CreatePostScreen() {
  const { colors } = useTheme();
  const [content,setContent]=useState('');
  const [displayName,setDisplayName]=useState('Your profile');
  const [publishing,setPublishing]=useState(false);
  useEffect(()=>{let active=true;supabase.auth.getUser().then(async({data})=>{if(!data.user)return;const {data:profile}=await supabase.from('profiles').select('display_name').eq('id',data.user.id).single();if(active&&profile)setDisplayName(profile.display_name)});return()=>{active=false}},[]);
  const publish=async()=>{
    const text=content.trim();
    if(!text||text.length>2000){Alert.alert('Invalid post','Write between 1 and 2,000 characters.');return}
    setPublishing(true);
    try{
      const {data:{user},error:userError}=await supabase.auth.getUser();
      if(userError||!user){Alert.alert('Sign in required','Please sign in again to publish.');return}
      const {error}=await supabase.from('posts').insert({author_id:user.id,content:text,community_id:null});
      if(error){Alert.alert('Post failed',error.message);return}
      setContent('');Alert.alert('Published','Your post is now on the feed. Open Home to see it.');
    }catch{Alert.alert('Connection problem','Unable to publish right now.')}finally{setPublishing(false)}
  };
  return <Screen style={styles.screen}><View style={styles.header}><Text style={[styles.heading,{color:colors.text}]}>Create a post</Text><Text style={[styles.sub,{color:colors.textMuted}]}>Share something with your community.</Text></View><Card style={styles.card}><View style={styles.author}><Avatar name={displayName} size={42}/><View><Text style={[styles.name,{color:colors.text}]}>{displayName}</Text><Text style={{color:colors.textMuted,fontSize:12}}>Posting to Everyone</Text></View></View><Input multiline value={content} onChangeText={setContent} placeholder="What's on your mind?" maxLength={2000} style={styles.textarea}/><Text style={[styles.hint,{color:colors.textMuted}]}>{content.length}/2000 · Visible to signed-in Nookly members.</Text><Button title={publishing?'Publishing...':'Publish post'} onPress={publish} disabled={!content.trim()||publishing} loading={publishing}/></Card></Screen>;
}
const styles=StyleSheet.create({screen:{gap:16},header:{gap:4},heading:{fontSize:24,fontWeight:'700'},sub:{fontSize:13},card:{gap:16},author:{flexDirection:'row',alignItems:'center',gap:10},name:{fontSize:14,fontWeight:'700'},textarea:{minHeight:150,textAlignVertical:'top',paddingTop:12},hint:{fontSize:12,lineHeight:18}});
