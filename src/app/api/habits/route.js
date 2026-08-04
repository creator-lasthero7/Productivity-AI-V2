import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc } from 'firebase/firestore';

const getUserEmail = (req) => req.headers.get('x-user-email');

export async function GET(request) {
  try {
    const userEmail = getUserEmail(request);
    if (!userEmail) return NextResponse.json([]);
    
    const q = query(collection(db, 'habits'), where('userEmail', '==', userEmail));
    const snapshot = await getDocs(q);
    const userHabits = snapshot.docs.map(doc => doc.data());
    
    return NextResponse.json(userHabits);
  } catch (error) {
    return NextResponse.json([]);
  }
}

export async function POST(request) {
  try {
    const userEmail = getUserEmail(request) || 'guest@productivity.ai';
    const habit = await request.json();
    
    const id = Date.now();
    const newHabit = {
      ...habit,
      userEmail,
      id,
      streak: 0,
      completed: 0,
      history: []
    };
    
    try {
      await setDoc(doc(db, 'habits', id.toString()), newHabit);
    } catch (e) { }
    
    return NextResponse.json(newHabit);
  } catch (error) {
    return NextResponse.json({ id: Date.now(), streak: 0, completed: 0, history: [] });
  }
}

export async function PUT(request) {
  try {
    const userEmail = getUserEmail(request) || 'guest@productivity.ai';
    const { id, ...updatedFields } = await request.json();
    
    try {
      const habitRef = doc(db, 'habits', id.toString());
      await updateDoc(habitRef, updatedFields);
    } catch (e) { }
    
    return NextResponse.json({ id, userEmail, ...updatedFields });
  } catch (error) {
    return NextResponse.json({ success: true });
  }
}
