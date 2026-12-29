import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../../components/Screen';
import Card from '../../../components/Card';
import Avatar from '../../../components/Avatar';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import { useTheme } from '../../../theme';

export default function CreatePostScreen() {
  const { colors } = useTheme();
  const [content, setContent] = useState('');
  const [community, setCommunity] = useState('Everyone');
  return <Screen style={styles.screen}>
    <View style={styles.header}><Text style={[styles.heading, { color: colors.text }]}>Create a post</Text><Text style={[styles.sub, { color: colors.textMuted }]}>Share something with your community.</Text></View>
    <Card style={styles.card}>
      <View style={styles.author}><Avatar name="JC Belocura" size={42} /><View><Text style={[styles.name, { color: colors.text }]}>JC Belocura</Text><Text style={{ color: colors.textMuted, fontSize: 12 }}>Posting to {community}</Text></View></View>
      <Input multiline value={content} onChangeText={setContent} placeholder="What's on your mind?" style={styles.textarea} />
      <Text style={[styles.hint, { color: colors.textMuted }]}>Add a photo or start a discussion with your community.</Text>
      <Button title="Publish post" onPress={() => setContent('')} disabled={!content.trim()} />
    </Card>
  </Screen>;
}
const styles = StyleSheet.create({
  screen: { gap: 16 }, header: { gap: 4 }, heading: { fontSize: 24, fontWeight: '700' }, sub: { fontSize: 13 },
  card: { gap: 16 }, author: { flexDirection: 'row', alignItems: 'center', gap: 10 }, name: { fontSize: 14, fontWeight: '700' },
  textarea: { minHeight: 150, textAlignVertical: 'top', paddingTop: 12 }, hint: { fontSize: 12, lineHeight: 18 },
});
