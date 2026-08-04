import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';

const getUserEmail = (req) => req.headers.get('x-user-email');

export async function GET(request) {
  try {
    const userEmail = getUserEmail(request);
    if (!userEmail) return NextResponse.json([]);
    
    const q = query(collection(db, 'tasks'), where('userEmail', '==', userEmail));
    const snapshot = await getDocs(q);
    const userTasks = snapshot.docs.map(doc => doc.data());
    
    userTasks.sort((a, b) => b.id - a.id);
    
    return NextResponse.json(userTasks);
  } catch (error) {
    console.warn('Firestore tasks GET failed, returning empty list');
    return NextResponse.json([]);
  }
}

export async function POST(request) {
  try {
    const userEmail = getUserEmail(request) || 'guest@productivity.ai';
    const task = await request.json();
    
    const id = Date.now();
    const newTask = {
      ...task,
      userEmail,
      id,
      done: false,
      marker: task.marker || { type: 'EMOJI', value: '📌' },
      subtasks: task.subtasks || []
    };
    
    try {
      await setDoc(doc(db, 'tasks', id.toString()), newTask);
    } catch (e) { }
    
    return NextResponse.json(newTask);
  } catch (error) {
    return NextResponse.json({ id: Date.now(), done: false, subtasks: [] });
  }
}

export async function PUT(request) {
  try {
    const userEmail = getUserEmail(request) || 'guest@productivity.ai';
    const { id, ...updatedFields } = await request.json();
    
    try {
      const taskRef = doc(db, 'tasks', id.toString());
      await updateDoc(taskRef, updatedFields);
    } catch (e) { }
    
    return NextResponse.json({ id, userEmail, ...updatedFields });
  } catch (error) {
    return NextResponse.json({ success: true });
  }
}

export async function DELETE(request) {
  try {
    const userEmail = getUserEmail(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    try {
      await deleteDoc(doc(db, 'tasks', id.toString()));
    } catch (e) { }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: true });
  }
}
