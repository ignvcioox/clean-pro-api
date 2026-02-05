import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
   @PrimaryGeneratedColumn('uuid')
   id: string;

   @Column('text', { nullable: true })
   fullName: string;

   @Column({ unique: true, nullable: false })
   email: string;

   @Column({ default: 'user' })
   rol?: string;

   @Column('boolean', { default: true })
   isActive: boolean;

   @Column({ select: false, nullable: true })
   password?: string;

   @Column('text', { nullable: true })
   photo?: string;

   @Column('text', { nullable: true })
   phone?: string;

   @CreateDateColumn()
   createdAt: Date;

   @Column('text', { nullable: false })
   region: string;
}
