import {
   Column,
   Entity,
   PrimaryGeneratedColumn
} from 'typeorm';

@Entity()
export class User {
   @PrimaryGeneratedColumn('uuid')
   id: string;

   @Column('text', { nullable: true })
   fullName: string;

   @Column({ unique: true, nullable: false })
   email: string;

   @Column({ default: 'user' })
   rol: string;

   @Column('boolean', { default: true })
   isActive: boolean;

   @Column({ select: false, nullable: false })
   password: string;
}
