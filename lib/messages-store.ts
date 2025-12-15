import { Message } from '@/types/message';
import { supabaseAdmin } from './supabase';

// Supabase-based storage for messages
export async function getMessages(): Promise<Message[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select(`
        *,
        users (
          id,
          name,
          email,
          phone,
          company,
          position
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }

    // Transform Supabase data to Message format
    return (data || []).map((msg: any) => ({
      id: msg.id,
      user_id: msg.user_id,
      userName: msg.users?.name || 'Unknown',
      userEmail: msg.users?.email || '',
      message: msg.message,
      status: msg.status as 'pending' | 'approved' | 'sent',
      createdAt: msg.created_at,
      sentAt: msg.sent_at,
      userData: {
        id: msg.users?.id,
        name: msg.users?.name,
        email: msg.users?.email,
        phone: msg.users?.phone,
        company: msg.users?.company,
        position: msg.users?.position,
      },
    }));
  } catch (error) {
    console.error('Error in getMessages:', error);
    return [];
  }
}

export async function addMessage(message: Omit<Message, 'id' | 'createdAt'>): Promise<Message> {
  try {
    // First, find or create the user
    let userId: string;

    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', message.userEmail)
      .single();

    if (existingUser) {
      userId = existingUser.id;
    } else {
      // Create new user
      const { data: newUser, error: userError } = await supabaseAdmin
        .from('users')
        .insert({
          name: message.userName,
          email: message.userEmail,
          ...(message.userData?.phone && { phone: message.userData.phone }),
          ...(message.userData?.company && { company: message.userData.company }),
          ...(message.userData?.position && { position: message.userData.position }),
        })
        .select('id')
        .single();

      if (userError || !newUser) {
        throw new Error(`Failed to create user: ${userError?.message}`);
      }
      userId = newUser.id;
    }

    // Create the message
    const { data: newMessage, error: messageError } = await supabaseAdmin
      .from('messages')
      .insert({
        user_id: userId,
        message: message.message,
        status: message.status || 'pending',
        metadata: message.userData || {},
      })
      .select(`
        *,
        users (
          id,
          name,
          email,
          phone,
          company,
          position
        )
      `)
      .single();

    if (messageError || !newMessage) {
      throw new Error(`Failed to create message: ${messageError?.message}`);
    }

    // Transform to Message format
    return {
      id: newMessage.id,
      user_id: newMessage.user_id,
      userName: newMessage.users?.name || message.userName,
      userEmail: newMessage.users?.email || message.userEmail,
      message: newMessage.message,
      status: newMessage.status as 'pending' | 'approved' | 'sent',
      createdAt: newMessage.created_at,
      sentAt: newMessage.sent_at || undefined,
      userData: {
        id: newMessage.users?.id,
        name: newMessage.users?.name,
        email: newMessage.users?.email,
        phone: newMessage.users?.phone,
        company: newMessage.users?.company,
        position: newMessage.users?.position,
      },
    };
  } catch (error) {
    console.error('Error in addMessage:', error);
    throw error;
  }
}

export async function updateMessage(
  id: string,
  updates: Partial<Message>
): Promise<Message | null> {
  try {
    const updateData: any = {};

    if (updates.status) {
      updateData.status = updates.status;
    }
    if (updates.sentAt) {
      updateData.sent_at = updates.sentAt;
    }
    if (updates.message) {
      updateData.message = updates.message;
    }

    const { data: updatedMessage, error } = await supabaseAdmin
      .from('messages')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        users (
          id,
          name,
          email,
          phone,
          company,
          position
        )
      `)
      .single();

    if (error || !updatedMessage) {
      console.error('Error updating message:', error);
      return null;
    }

    // Transform to Message format
    return {
      id: updatedMessage.id,
      user_id: updatedMessage.user_id,
      userName: updatedMessage.users?.name || 'Unknown',
      userEmail: updatedMessage.users?.email || '',
      message: updatedMessage.message,
      status: updatedMessage.status as 'pending' | 'approved' | 'sent',
      createdAt: updatedMessage.created_at,
      sentAt: updatedMessage.sent_at || undefined,
      userData: {
        id: updatedMessage.users?.id,
        name: updatedMessage.users?.name,
        email: updatedMessage.users?.email,
        phone: updatedMessage.users?.phone,
        company: updatedMessage.users?.company,
        position: updatedMessage.users?.position,
      },
    };
  } catch (error) {
    console.error('Error in updateMessage:', error);
    return null;
  }
}

export async function getMessage(id: string): Promise<Message | undefined> {
  try {
    const { data, error } = await supabaseAdmin
      .from('messages')
      .select(`
        *,
        users (
          id,
          name,
          email,
          phone,
          company,
          position
        )
      `)
      .eq('id', id)
      .single();

    if (error || !data) {
      return undefined;
    }

    // Transform to Message format
    return {
      id: data.id,
      user_id: data.user_id,
      userName: data.users?.name || 'Unknown',
      userEmail: data.users?.email || '',
      message: data.message,
      status: data.status as 'pending' | 'approved' | 'sent',
      createdAt: data.created_at,
      sentAt: data.sent_at || undefined,
      userData: {
        id: data.users?.id,
        name: data.users?.name,
        email: data.users?.email,
        phone: data.users?.phone,
        company: data.users?.company,
        position: data.users?.position,
      },
    };
  } catch (error) {
    console.error('Error in getMessage:', error);
    return undefined;
  }
}
