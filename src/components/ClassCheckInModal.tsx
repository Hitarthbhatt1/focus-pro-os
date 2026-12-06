import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ClassCheckIn, TimetableEntry, Subject, Task } from '../types';
import { Sparkles, Clock, BookOpen, Check, X, BellOff, XCircle } from 'lucide-react';

interface ClassCheckInModalProps {
  checkIn: ClassCheckIn | null;
  timetableEntry: TimetableEntry | undefined;
  onClose: () => void;
  onSubmit: (checkIn: ClassCheckIn, homeworkTask?: Omit<Task, 'id'>, createFlashcard?: boolean) => void;
  onSnooze: (checkInId: string, hours: number) => void;
  onDidNotHappen: (checkInId: string) => void;
  onPauseSubject: (subjectName: string) => void;
}

export const ClassCheckInModal: React.FC<ClassCheckInModalProps> = ({
  checkIn,
  timetableEntry,
  onClose,
  onSubmit,
  onSnooze,
  onDidNotHappen,
  onPauseSubject
}) => {
  const [coveredTopic, setCoveredTopic] = useState('');
  const [hasHomework, setHasHomework] = useState<boolean | null>(null);
  const [homeworkDetails, setHomeworkDetails] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(30);
  const [createFlashcard, setCreateFlashcard] = useState<boolean>(false);

  if (!checkIn) return null;

  const handleSubmit = () => {
    const updatedCheckIn = {
      ...checkIn,
      coveredTopic,
      homeworkAssigned: hasHomework || false,
      homeworkDetails: hasHomework ? homeworkDetails : undefined,
      estimatedMinutes: hasHomework ? estimatedMinutes : undefined,
      status: 'Completed' as const
    };

    let homeworkTask: Omit<Task, 'id'> | undefined = undefined;

    // Auto-calculate next occurrence for due date handled in App.tsx or we can return it.
    // We'll return the homework task details and let App.tsx handle finding the due date 
    // based on the timetable.
    if (hasHomework && homeworkDetails) {
      homeworkTask = {
        title: `HW: ${checkIn.subject} - ${homeworkDetails}`,
        status: 'Not started',
        priority: 'Medium',
        date: new Date().toISOString().split('T')[0],
        estimatedDuration: estimatedMinutes
      };
    }

    onSubmit(updatedCheckIn, homeworkTask, createFlashcard);
    resetForm();
  };

  const resetForm = () => {
    setCoveredTopic('');
    setHasHomework(null);
    setHomeworkDetails('');
    setEstimatedMinutes(30);
    setCreateFlashcard(false);
  };

  const handleSnooze = () => {
    onSnooze(checkIn.id, 1); // 1 hour snooze
    resetForm();
  };

  const handleDidNotHappen = () => {
    onDidNotHappen(checkIn.id);
    resetForm();
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  return (
    <Dialog open={!!checkIn} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl border-border/50 shadow-2xl">
        <DialogHeader>
          <div className="mx-auto w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
            <Sparkles className="text-primary" size={24} />
          </div>
          <DialogTitle className="text-center text-xl font-black">Class Ended: {checkIn.subject}</DialogTitle>
          <DialogDescription className="text-center">
            Take 30 seconds to log what happened.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">What did {timetableEntry?.teacher || 'the teacher'} cover?</Label>
            <Input 
              value={coveredTopic} 
              onChange={e => setCoveredTopic(e.target.value)} 
              placeholder="e.g. Thermodynamics intro, chapter 4..."
              className="bg-muted/50 border-border/50 focus-visible:ring-primary/20 rounded-xl"
            />
            {coveredTopic.length > 5 && (
              <div className="flex items-center space-x-2 mt-2 bg-primary/5 p-3 rounded-xl border border-primary/10">
                <input
                  type="checkbox"
                  id="create-flashcard"
                  checked={createFlashcard}
                  onChange={(e) => setCreateFlashcard(e.target.checked)}
                  className="rounded border-primary text-primary focus:ring-primary"
                />
                <Label htmlFor="create-flashcard" className="text-xs font-medium cursor-pointer">
                  Auto-generate a review flashcard from this topic
                </Label>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Any homework?</Label>
            <div className="grid grid-cols-2 gap-3">
              <Button 
                type="button" 
                variant={hasHomework === true ? 'default' : 'outline'} 
                className={`rounded-xl h-12 ${hasHomework === true ? 'bg-primary text-primary-foreground' : 'hover:bg-primary/10'}`}
                onClick={() => setHasHomework(true)}
              >
                <Check className="mr-2" size={16} /> Yes
              </Button>
              <Button 
                type="button" 
                variant={hasHomework === false ? 'default' : 'outline'} 
                className={`rounded-xl h-12 ${hasHomework === false ? 'bg-secondary text-secondary-foreground' : 'hover:bg-secondary/10'}`}
                onClick={() => setHasHomework(false)}
              >
                <X className="mr-2" size={16} /> No
              </Button>
            </div>
          </div>

          {hasHomework && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">What's the homework?</Label>
                <Input 
                  value={homeworkDetails} 
                  onChange={e => setHomeworkDetails(e.target.value)} 
                  placeholder="e.g. Read pages 40-55, Do problems 1-5"
                  className="bg-muted/50 border-border/50 focus-visible:ring-primary/20 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Estimated time (minutes)</Label>
                <Input 
                  type="number"
                  value={estimatedMinutes} 
                  onChange={e => setEstimatedMinutes(parseInt(e.target.value) || 0)} 
                  className="bg-muted/50 border-border/50 focus-visible:ring-primary/20 rounded-xl"
                />
              </div>
              <div className="text-xs text-primary/80 font-medium bg-primary/10 p-3 rounded-lg flex gap-2 items-start">
                <Clock size={14} className="mt-0.5 shrink-0" />
                <p>We'll auto-calculate the due date based on when {checkIn.subject} meets next!</p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-col gap-2">
          <Button onClick={handleSubmit} className="w-full rounded-xl h-12 font-bold text-md" disabled={hasHomework === null}>
            Save Check-in
          </Button>
          <div className="flex gap-2 w-full mt-2">
             <Button variant="ghost" onClick={handleSnooze} className="flex-1 text-xs text-muted-foreground rounded-xl">
               <Clock className="mr-2" size={14} /> Snooze 1hr
             </Button>
             <Button variant="ghost" onClick={handleDidNotHappen} className="flex-1 text-xs text-muted-foreground rounded-xl">
               <XCircle className="mr-2" size={14} /> Didn't Happen
             </Button>
          </div>
          {timetableEntry && (
            <Button variant="ghost" onClick={() => onPauseSubject(checkIn.subject)} className="w-full text-xs text-muted-foreground opacity-60 hover:opacity-100 rounded-xl mt-1">
              <BellOff className="mr-2" size={12} /> Pause notifications for {checkIn.subject}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
