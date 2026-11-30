import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import axios from 'axios';
import Swal from 'sweetalert2';
import { AuthService } from '../services/auth.service';

interface Team {
  id: number;
  name: string;
}

@Component({
  selector: 'app-gestion-equipe',
  templateUrl: './gestion-equipe.component.html',
  styleUrls: ['./gestion-equipe.component.scss']
})
export class GestionEquipeComponent implements OnInit {
  name = '';
  searchTerm = '';
  loader = true;
  loadError = false;
  equip: Team = { id: 0, name: '' };
  readData: Team[] = [];

  constructor(public authService: AuthService) { }

  get filteredTeams(): Team[] {
    const search = this.searchTerm.trim().toLocaleLowerCase();
    return this.readData.filter(team => team.name.toLocaleLowerCase().includes(search));
  }

  ngOnInit(): void {
    void this.getAll();
  }

  getInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length > 1) {
      return `${words[0][0]}${words[1][0]}`.toLocaleUpperCase();
    }
    return (words[0] || 'EQ').slice(0, 2).toLocaleUpperCase();
  }

  setData(item: Team): void {
    this.equip = { id: item.id, name: item.name };
  }

  resetData(): void {
    this.equip = { id: 0, name: '' };
    this.name = '';
  }

  async onSubmit(form: NgForm): Promise<void> {
    if (!form.valid || !this.name.trim()) {
      return;
    }
    await this.addEquip(this.name.trim());
  }

  async addEquip(name: string): Promise<void> {
    try {
      await axios.post('equip/create', { name });
      this.AlertSuccess('L’équipe a été ajoutée.');
      await this.getAll();
    } catch (error) {
      console.error('Échec de l’ajout de l’équipe.', error);
      this.AlertError('Impossible d’ajouter cette équipe.');
    }
  }

  isValidated(): boolean {
    return Boolean(this.equip.name.trim());
  }

  async update(): Promise<void> {
    if (!this.isValidated()) {
      return;
    }
    try {
      await axios.put('equip/update', this.equip);
      this.AlertSuccess('Les modifications ont été enregistrées.');
      await this.getAll();
    } catch (error) {
      console.error('Échec de la modification de l’équipe.', error);
      this.AlertError('Impossible de modifier cette équipe.');
    }
  }

  async Delete(key: number): Promise<void> {
    try {
      await axios.delete(`equip/delete/${key}`);
      this.AlertSuccess('L’équipe a été supprimée.');
      await this.getAll();
    } catch (error) {
      console.error('Échec de la suppression de l’équipe.', error);
      this.AlertError('Impossible de supprimer cette équipe.');
    }
  }

  async getAll(): Promise<void> {
    this.resetData();
    this.loader = true;
    this.loadError = false;
    try {
      const response = await axios.get<Team[]>('equip/all');
      if (!Array.isArray(response.data)) {
        throw new Error('The teams endpoint returned an invalid response.');
      }
      this.readData = response.data;
    } catch (error) {
      console.error('Échec du chargement des équipes.', error);
      this.loadError = true;
    } finally {
      this.loader = false;
    }
  }

  AlertSuccess(message: string): void {
    void Swal.fire({
      title: 'Terminé',
      text: message,
      icon: 'success'
    });
  }

  AlertError(message: string): void {
    void Swal.fire({
      title: 'Une erreur est survenue',
      text: message,
      icon: 'error'
    });
  }
}
