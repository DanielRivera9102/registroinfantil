from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from accounts.models import Usuario

from .models import *


class LocalidadTests(APITestCase):

    def setUp(self):
        self.localidad = Localidad.objects.create(
            nombre="Localidad de prueba",
            municipio="Flores",
            departamento="Petén"
        )

        self.localidad2 = Localidad.objects.create(
                    nombre="Localidad de prueba",
                    municipio="Poptun",
                    departamento="Petén"
                )
        
        self.localidad3 = Localidad.objects.create(
                    nombre="Localidad de prueba",
                    municipio="Dolores",
                    departamento="Petén"
                )

        self.localidad4 = Localidad.objects.create(
                    nombre="Localidad de prueba",
                    municipio="Dolores",
                    departamento="Petén"
                )


        personal = PersonalSalud.objects.create(
            nombre="Supervisor de prueba",
            profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad
        )

        familiar = Madre.objects.create(
            nombre="Maria Antonieta",
            cui="1234567890",
            fecha_nacimiento="2000-02-23",
            telefono="12345678",
            localidad=self.localidad
        )

        self.supervisor = Usuario.objects.create_user(
            username="supervisor_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.SUPERVISOR
        )

        self.personal = Usuario.objects.create_user(
            username="personal_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.PERSONAL_SALUD,
            personal=personal
        )

        self.familiar = Usuario.objects.create_user(
            username="familiar_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.FAMILIAR,
            madre=familiar
        )

    def test_supervisor_puede_listar_todos(self):
        self.client.force_authenticate(
            user=self.supervisor
        )

        response = self.client.get(
            '/api/localidades/',
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_personal_puede_listar_todos(self):
        self.client.force_authenticate(
            user=self.personal
        )

        response = self.client.get(
            '/api/localidades/',
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_familiar_no_puede_listar_todos(self):
        self.client.force_authenticate(
            user=self.familiar
        )

        response = self.client.get(
            '/api/localidades/',
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
        
    def test_supervisor_puede_crear_localidad(self):

        self.client.force_authenticate(
            user=self.supervisor
        )

        datos = {
            'nombre': 'Nueva localidad',
            'municipio': 'Poptún',
            'departamento': 'Petén'
        }

        response = self.client.post(
            '/api/localidades/',
            datos,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            Localidad.objects.filter(
                nombre='Nueva localidad'
            ).exists()
        )

    def test_personal_no_puede_crear_localidad(self):

        self.client.force_authenticate(
            user=self.personal
        )

        datos = {
            'nombre': 'Nueva localidad',
            'municipio': 'Poptún',
            'departamento': 'Petén'
        }

        response = self.client.post(
            '/api/localidades/',
            datos,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.assertFalse(
            Localidad.objects.filter(
                nombre='Nueva localidad'
            ).exists()
        )

    def test_familiar_no_puede_crear_localidad(self):
    
            self.client.force_authenticate(
                user=self.familiar
            )
    
            datos = {
                'nombre': 'Nueva localidad',
                'municipio': 'Poptún',
                'departamento': 'Petén'
            }
    
            response = self.client.post(
                '/api/localidades/',
                datos,
                format='json'
            )
    
            self.assertEqual(
                response.status_code,
                status.HTTP_403_FORBIDDEN
            )
    
            self.assertFalse(
                Localidad.objects.filter(
                    nombre='Nueva localidad'
                ).exists()
            )

    def test_supervisor_puede_borrar_localidad(self):
        self.client.force_authenticate(
            user=self.supervisor
        )

        response = self.client.delete(
            f'/api/localidades/{self.localidad4.id}/',
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

    def test_personal_no_puede_borrar_localidad(self):
        self.client.force_authenticate(
            user=self.personal
        )

        response = self.client.delete(
            f'/api/localidades/{self.localidad3.id}/',
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_familiar_no_puede_borrar_localidad(self):
        self.client.force_authenticate(
            user=self.familiar
        )

        response = self.client.delete(
            f'/api/localidades/{self.localidad3.id}/',
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_supervisor_puede_actualizar_localidad(self):
        self.client.force_authenticate(
            user=self.supervisor
        )

        response = self.client.patch(
            f'/api/localidades/{self.localidad.id}/',
            {
            'nombre': 'Nuevo nombre'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_personal_no_puede_actualizar_localidad(self):
        self.client.force_authenticate(
            user=self.personal
        )

        response = self.client.patch(
            f'/api/localidades/{self.localidad.id}/',
            {
            'nombre': 'Nuevo nombre'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_familiar_no_puede_actualizar_localidad(self):
        self.client.force_authenticate(
            user=self.familiar
        )

        response = self.client.patch(
            f'/api/localidades/{self.localidad.id}/',
            {
            'nombre': 'Nuevo nombre'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

class MadreTests(APITestCase):
    def setUp(self):
        self.localidad = Localidad.objects.create(
            nombre="Localidad uno",
            municipio="Flores",
            departamento="Petén"
        )
        self.localidad2 = Localidad.objects.create(
            nombre="Localidad dos",
            municipio="Poptún",
            departamento="Petén"
        )

        self.personal = PersonalSalud.objects.create(
            nombre="Personal uno",
            profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad
        )
        self.madre = Madre.objects.create(
            nombre="Madre uno",
            cui="1000000000001",
            fecha_nacimiento="1990-01-01",
            telefono="12345678",
            localidad=self.localidad
        )
        self.madre2 = Madre.objects.create(
            nombre="Madre dos",
            cui="1000000000002",
            fecha_nacimiento="1992-02-02",
            telefono="87654321",
            localidad=self.localidad2
        )
        self.nino = Nino.objects.create(
            nombre="Nino uno",
            apellido="Prueba",
            fecha_nacimiento="2024-01-01",
            sexo=Nino.Sexo.MASCULINO,
            localidad=self.localidad,
            madre=self.madre
        )

        self.supervisor = Usuario.objects.create_user(
            username="supervisor_madre",
            password="PruebaLocal123!",
            rol=Usuario.Rol.SUPERVISOR
        )
        self.usuario_personal = Usuario.objects.create_user(
            username="personal_madre",
            password="PruebaLocal123!",
            rol=Usuario.Rol.PERSONAL_SALUD,
            personal=self.personal
        )
        self.usuario_familiar = Usuario.objects.create_user(
            username="familiar_madre",
            password="PruebaLocal123!",
            rol=Usuario.Rol.FAMILIAR,
            madre=self.madre
        )

    def test_supervisor_puede_listar_todas_las_madres(self):
        self.client.force_authenticate(user=self.supervisor)
        response = self.client.get('/api/madres/', format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), Madre.objects.count())

    def test_personal_solo_lista_madres_de_su_localidad(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.get('/api/madres/', format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.madre.id)

    def test_familiar_solo_lista_su_madre(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        response = self.client.get('/api/madres/', format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.madre.id)

    def test_personal_no_puede_consultar_madre_de_otra_localidad(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.get(f'/api/madres/{self.madre2.id}/', format='json')

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_familiar_no_puede_consultar_otra_madre(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        response = self.client.get(f'/api/madres/{self.madre2.id}/', format='json')

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_supervisor_puede_crear_madre(self):
        self.client.force_authenticate(user=self.supervisor)
        datos = {
            'nombre': 'Madre nueva',
            'cui': '1000000000003',
            'fecha_nacimiento': '1995-05-05',
            'telefono': '12345678',
            'localidad': self.localidad2.id,
        }
        response = self.client.post('/api/madres/', datos, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Madre.objects.filter(cui='1000000000003').exists())

    def test_personal_puede_crear_madre_en_su_localidad(self):
        self.client.force_authenticate(user=self.usuario_personal)
        datos = {
            'nombre': 'Madre nueva',
            'cui': '1000000000004',
            'fecha_nacimiento': '1995-05-05',
            'telefono': '12345678',
            'localidad': self.localidad.id,
        }
        response = self.client.post('/api/madres/', datos, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Madre.objects.get(cui='1000000000004').localidad, self.localidad)

    def test_personal_no_puede_crear_madre_en_otra_localidad(self):
        self.client.force_authenticate(user=self.usuario_personal)
        datos = {
            'nombre': 'Madre fuera de localidad',
            'cui': '1000000000005',
            'fecha_nacimiento': '1995-05-05',
            'telefono': '12345678',
            'localidad': self.localidad2.id,
        }
        response = self.client.post('/api/madres/', datos, format='json')

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(Madre.objects.filter(cui='1000000000005').exists())

    def test_familiar_no_puede_crear_madre(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        datos = {
            'nombre': 'Madre nueva',
            'cui': '1000000000006',
            'fecha_nacimiento': '1995-05-05',
            'telefono': '12345678',
            'localidad': self.localidad.id,
        }
        response = self.client.post('/api/madres/', datos, format='json')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_personal_no_puede_cambiar_madre_a_otra_localidad(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.patch(
            f'/api/madres/{self.madre.id}/',
            {'localidad': self.localidad2.id},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.madre.refresh_from_db()
        self.assertEqual(self.madre.localidad, self.localidad)

    def test_familiar_no_puede_actualizar_ni_eliminar_madre(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        response = self.client.patch(
            f'/api/madres/{self.madre.id}/',
            {'nombre': 'Nombre cambiado'},
            format='json'
        )
        response2 = self.client.delete(f'/api/madres/{self.madre.id}/')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(response2.status_code, status.HTTP_403_FORBIDDEN)

class NinosTests(APITestCase):
    def setUp(self):
        self.localidad = Localidad.objects.create(
            nombre="Localidad de prueba",
            municipio="Flores",
            departamento="Petén"
        )

        self.localidad2 = Localidad.objects.create(
                    nombre="Localidad de prueba",
                    municipio="Poptun",
                    departamento="Petén"
                )

        self.personal = PersonalSalud.objects.create(
            nombre="Supervisor de prueba",
            profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad
        )

        self.familiar = Madre.objects.create(
            nombre="Maria Antonieta",
            cui="1234567890",
            fecha_nacimiento="2000-02-23",
            telefono="12345678",
            localidad=self.localidad
        )

        self.familiar2 = Madre.objects.create(
            nombre="Maria Antonieta",
            cui="12345678901",
            fecha_nacimiento="2000-02-23",
            telefono="12345678",
            localidad=self.localidad2
        )

        self.supervisor_usuario = Usuario.objects.create_user(
            username="supervisor_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.SUPERVISOR
        )

        self.personal_usuario = Usuario.objects.create_user(
            username="personal_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.PERSONAL_SALUD,
            personal=self.personal
        )

        self.familiar_usuario = Usuario.objects.create_user(
            username="familiar_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.FAMILIAR,
            madre=self.familiar
        )    

        self.nino = Nino.objects.create(
            cui = "",
            nombre = "Maria",
            apellido="Del Carmen",
            fecha_nacimiento="2026-11-20",
            sexo = Nino.Sexo.FEMENINO,
            localidad=self.localidad,
            madre=self.familiar,
        )
        
        self.nino2 = Nino.objects.create(
            cui = "1",
            nombre = "Maria",
            apellido="Castellanos",
            fecha_nacimiento="2026-11-20",
            sexo = Nino.Sexo.FEMENINO,
            localidad=self.localidad2,
            madre=self.familiar2,
        )

        self.nino3 = Nino.objects.create(
            cui = "2",
            nombre = "Maria",
            apellido="Castellanos",
            fecha_nacimiento="2026-11-20",
            sexo = Nino.Sexo.FEMENINO,
            localidad=self.localidad2,
            madre=self.familiar,
        )

    def test_supervisor_puede_crear_nino_y_con_cui_vacio(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )
        
        datos = {
            'cui' : "",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad.id,
            'madre' : self.familiar.id,
        }

        datos2 = {
            'cui' : "",
            'nombre' : "Rayden",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad2.id,
            'madre' : self.familiar.id,
        }

        datos3 = {
            'cui' : "123456",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad.id,
            'madre' : self.familiar.id,
        }

        response = self.client.post(
            '/api/ninos/',
            datos,
            format="json"
        )

        response2 = self.client.post(
            '/api/ninos/',
            datos2,
            format="json"
        )

        response3 = self.client.post(
            '/api/ninos/',
            datos3,
            format="json"
        )
        

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response3.status_code,
            status.HTTP_201_CREATED
        )

        self.assertIsNone(Nino.objects.get(id=response.data['id']).cui)

    def test_supervisor_no_puede_crear_nino_si_existe_cui(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )
        
        datos = {
            'cui' : "1",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad.id,
            'madre' : self.familiar.id,
        }

        response = self.client.post(
            '/api/ninos/',
            datos,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_familiar_no_puede_crear_nino(self):
        self.client.force_authenticate(
            user=self.familiar_usuario
        )
        
        datos = {
            'cui' : "1",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad.id,
            'madre' : self.familiar.id,
        }

        response = self.client.post(
            '/api/ninos/',
            datos,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_personal_puede_crear_nino_y_con_cui_vacio(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )
        
        datos = {
            'cui' : "",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad.id,
            'madre' : self.familiar.id,
        }

        response = self.client.post(
            '/api/ninos/',
            datos,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )
    
    def test_personal_no_puede_crear_otra_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )
        
        datos = {
            'cui' : "",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad2.id,
            'madre' : self.familiar.id,
        }

        response = self.client.post(
            '/api/ninos/',
            datos,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_supervisor_puede_actualizar_nino(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )
        
        datos = {
            'cui' : "1",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad.id,
            'madre' : self.familiar.id,
        }

        response = self.client.patch(
            f'/api/ninos/{self.nino2.id}/',
            {
                'nombre' : 'Sofia'
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )
    
    def test_familiar_no_puede_actualizar_nino(self):
        self.client.force_authenticate(
            user=self.familiar_usuario
        )

        response = self.client.patch(
            f'/api/ninos/{self.nino2.id}/',
            {
                'nombre' : 'Sofia'
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_personal_actualizar_misma_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )
        

        response = self.client.patch(
            f'/api/ninos/{self.nino.id}/',
            {
                'nombre' : 'Carlos'
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_personal_no_puede_actualizar_otra_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )
        

        response = self.client.patch(
            f'/api/ninos/{self.nino2.id}/',
            {
                'nombre' : 'Carlos'
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )
    
    def test_supervisor_puede_eliminar(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )

        response = self.client.delete(
            f'/api/ninos/{self.nino3.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

    def test_personal_no_puede_eliminar_otra_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        response = self.client.delete(
            f'/api/ninos/{self.nino.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )
        response2 = self.client.delete(
            f'/api/ninos/{self.nino2.id}/',
            format="json"
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_familiar_no_puede_eliminar(self):
        self.client.force_authenticate(
            user=self.familiar_usuario
        )

        response = self.client.delete(
            f'/api/ninos/{self.nino.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
        response2 = self.client.delete(
            f'/api/ninos/{self.nino2.id}/',
            format="json"
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_supervisor_puede_listar_todos(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )

        response = self.client.get(
            f'/api/ninos/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data),
            Nino.objects.count()
        )

    def test_personal_puede_listar_misma_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        response = self.client.get(
            f'/api/ninos/',
            format="json"
        )

        response2 = self.client.get(
            f'/api/ninos/{self.nino2.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotEqual(
            len(response.data),
            Nino.objects.count()
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_404_NOT_FOUND
        )

        self.assertNotEqual(
            len(response.data),
            Nino.objects.count()
        )

    def test_familiar_puede_listar_ninos_suyos(self):
        self.client.force_authenticate(
            user=self.familiar_usuario
        )

        response = self.client.get(
            f'/api/ninos/',
            format="json"
        )

        response2 = self.client.get(
            f'/api/ninos/{self.nino2.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotEqual(
            len(response.data),
            Nino.objects.count()
        )

        self.assertTrue(
            all(
                nino['madre'] == self.familiar_usuario.madre_id
                for nino in response.data
            )
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_404_NOT_FOUND
        )

        self.assertNotEqual(
            len(response.data),
            Nino.objects.count()
        )

    def test_personal_no_puede_actualizar_a_otra_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        response = self.client.patch(
            f'/api/ninos/{self.nino.id}/',
            {
                'localidad' : self.localidad2.id
            },
            format="json"
        )

        response2 = self.client.patch(
            f'/api/ninos/{self.nino.id}/',
            {
                'nombre' : 'pepe'
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_200_OK
        )      

        self.assertEqual(
            response2.data['nombre'],
            'pepe'
        )

    def test_personal_no_puede_crear_con_madre_de_otra_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )
        
        datos = {
            'cui' : "",
            'nombre' : "Carlos",
            'apellido' : "Del Carmen",
            'fecha_nacimiento' : "2026-11-20",
            'sexo' : Nino.Sexo.MASCULINO,
            'localidad' : self.localidad.id,
            'madre' : self.familiar2.id,
        }

        response = self.client.post(
            '/api/ninos/',
            datos,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

class VacunasTests(APITestCase):
    def setUp(self):
        self.localidad = Localidad.objects.create(
            nombre="Localidad de prueba",
            municipio="Flores",
            departamento="Petén"
        )

        self.localidad2 = Localidad.objects.create(
                    nombre="Localidad de prueba",
                    municipio="Poptun",
                    departamento="Petén"
                )

        self.personal = PersonalSalud.objects.create(
            nombre="Maria Carla",
            profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad
        )

        self.personal3 = PersonalSalud.objects.create(
            nombre="Carlos Martin",
            profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad
        )

        self.personal2 = PersonalSalud.objects.create(
            nombre="Carla",
            profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad2
        )

        self.familiar = Madre.objects.create(
            nombre="Maria Antonieta",
            cui="1234567890",
            fecha_nacimiento="2000-02-23",
            telefono="12345678",
            localidad=self.localidad
        )

        self.familiar2 = Madre.objects.create(
            nombre="Maria Antonieta",
            cui="12345678901",
            fecha_nacimiento="2000-02-23",
            telefono="12345678",
            localidad=self.localidad2
        )

        self.supervisor_usuario = Usuario.objects.create_user(
            username="supervisor_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.SUPERVISOR
        )

        self.personal_usuario = Usuario.objects.create_user(
            username="personal_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.PERSONAL_SALUD,
            personal=self.personal
        )

        self.familiar_usuario = Usuario.objects.create_user(
            username="familiar_test",
            password="PruebaLocal123!",
            rol=Usuario.Rol.FAMILIAR,
            madre=self.familiar
        )    

        self.nino = Nino.objects.create(
            cui = "",
            nombre = "Maria",
            apellido="Del Carmen",
            fecha_nacimiento="2026-11-20",
            sexo = Nino.Sexo.FEMENINO,
            localidad=self.localidad,
            madre=self.familiar,
        )
        
        self.nino2 = Nino.objects.create(
            cui = "1",
            nombre = "Maria",
            apellido="Castellanos",
            fecha_nacimiento="2026-11-20",
            sexo = Nino.Sexo.FEMENINO,
            localidad=self.localidad2,
            madre=self.familiar2,
        )

        self.nino3 = Nino.objects.create(
            cui = "123",
            nombre = "Mari",
            apellido="Castellanos",
            fecha_nacimiento="2026-11-20",
            sexo = Nino.Sexo.FEMENINO,
            localidad=self.localidad,
            madre=self.familiar,
        )

        self.tipovacuna = TipoVacuna.objects.create(
            nombre = "Coronavirus",
            edad_recomendada_meses = "0"
        )

        self.tipovacuna2 = TipoVacuna.objects.create(
            nombre = "Viruela",
            edad_recomendada_meses = "2"
        )

        self.tipovacuna3 = TipoVacuna.objects.create(
            nombre = "Gripe",
            edad_recomendada_meses = "2"
        )

        self.tipovacuna4 = TipoVacuna.objects.create(
            nombre = "Gripe",
            edad_recomendada_meses = "4"
        )

        self.vacuna = Vacuna.objects.create(
            nino = self.nino3,
            tipo_vacuna = self.tipovacuna4,
            personal = self.personal
        )

        self.vacuna2 = Vacuna.objects.create(
            nino = self.nino2,
            tipo_vacuna = self.tipovacuna3,
            personal = self.personal2
        )

        self.vacuna4 = Vacuna.objects.create(
            nino = self.nino2,
            tipo_vacuna = self.tipovacuna4,
            personal = self.personal2
        )

        self.vacuna3 = Vacuna.objects.create(
            nino = self.nino3,
            tipo_vacuna = self.tipovacuna,
            personal = self.personal3
        )
    
    def test_supervisor_no_puede_crear_vacunas(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )
        
        datos = {
            'nino' : self.nino.id,
            'tipo_vacuna' : self.tipovacuna.id,
        }

        response = self.client.post(
            '/api/vacunas/',
            datos,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_personal_puede_crear_vacunas_de_localidad_propia_y_no_de_otra(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )
        
        datos = {
            'nino' : self.nino.id,
            'tipo_vacuna' : self.tipovacuna2.id,
            
        }
        
        datos2 = {
            'nino' : self.nino2.id,
            'tipo_vacuna' : self.tipovacuna.id,
        }

        response = self.client.post(
            '/api/vacunas/',
            datos,
            format="json"
        )
        
        response2 = self.client.post(
            '/api/vacunas/',
            datos2,
            format="json"
        )     

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(Vacuna.objects.get(nino=self.nino).personal, 
                        self.personal_usuario.personal)

    def test_familiar_solo_puede_listar_vacunas(self):
        self.client.force_authenticate(
            user=self.familiar_usuario
        )
        
        datos = {
            'nino' : self.nino.id,
            'tipo_vacuna' : self.tipovacuna2.id,
            
        }

        response = self.client.post(
            '/api/vacunas/',
            datos,
            format="json"
        )

        response2 = self.client.patch(
            f'/api/vacunas/{self.vacuna.id}/',
            {
            'tipo_vacuna' : self.tipovacuna.id
            },
            format="json"
        )
        
        response3 = self.client.delete(
            f'/api/vacunas/{self.vacuna.id}/',
            format="json"
        )

        response4 = self.client.get(
            f'/api/vacunas/{self.vacuna.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_403_FORBIDDEN
        )
        
        self.assertEqual(
            response3.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.assertEqual(
            response4.status_code,
            status.HTTP_200_OK
        )

    def test_personal_solo_puede_actualizar_vacunas_propias(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        response = self.client.patch(
            f'/api/vacunas/{self.vacuna.id}/',
            {
                'tipo_vacuna' : self.tipovacuna2.id
            },
            format="json"
        )
        
        response2 = self.client.patch(
            f'/api/vacunas/{self.vacuna2.id}/',
            {
                'tipo_vacuna' : self.tipovacuna2.id
            },
            format="json"
        )     

        response3 = self.client.patch(
            f'/api/vacunas/{self.vacuna3.id}/',
            {
                'tipo_vacuna' : self.tipovacuna2.id
            },
            format="json"
        )    

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response2.status_code,
            status.HTTP_404_NOT_FOUND
        )

        self.assertEqual(
            response3.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_personal_no_puede_cambiar_nino_de_otra_localidad_en_vacuna(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        response = self.client.patch(
            f'/api/vacunas/{self.vacuna.id}/',
            {
                'nino' : self.nino2.id
            },
            format="json"
        )
            

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_personal_no_puede_aplicar_misma_vacuna_dos_veces(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        datos = {
            'nino' : self.nino3.id,
            'tipo_vacuna' : self.tipovacuna.id,
        }

        response = self.client.post(
            f'/api/vacunas/',
            datos,
            format="json"
        )
            

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )        

    def test_supervisor_puede_borrar_vacunas(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )

        response = self.client.delete(
            f'/api/vacunas/{self.vacuna4.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )  

    def test_personal_no_puede_borrar_vacunas(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        response = self.client.delete(
            f'/api/vacunas/{self.vacuna.id}/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_supervisor_recibe_todas_las_vacunas(self):
        self.client.force_authenticate(
            user=self.supervisor_usuario
        )

        response = self.client.get(
            f'/api/vacunas/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data),
            Vacuna.objects.count()
        )

    def test_personal_recibe_vacunas_de_su_localidad(self):
        self.client.force_authenticate(
            user=self.personal_usuario
        )

        response = self.client.get(
            f'/api/vacunas/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotEqual(
            len(response.data),
            Vacuna.objects.count()
        )

        self.assertTrue(
            all(
                Nino.objects.get(id=vacuna['nino']).localidad == self.personal_usuario.personal.localidad
                for vacuna in response.data
            )
        )

    def test_familiar_recibe_vacunas_de_ninos_suyos(self):
        self.client.force_authenticate(
            user=self.familiar_usuario
        )

        response = self.client.get(
            f'/api/vacunas/',
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotEqual(
            len(response.data),
            Vacuna.objects.count()
        )

        self.assertTrue(
            all(
                Nino.objects.get(id=vacuna['nino']).madre == self.familiar_usuario.madre
                for vacuna in response.data
            )
        )

class TipoVacunaTests(APITestCase):
    def setUp(self):
        self.localidad = Localidad.objects.create(
            nombre="Localidad tipo", municipio="Flores", departamento="Petén"
        )
        self.personal = PersonalSalud.objects.create(
            nombre="Personal tipo",
            profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad
        )
        self.madre = Madre.objects.create(
            nombre="Madre tipo", cui="2000000000001",
            fecha_nacimiento="1990-01-01", localidad=self.localidad
        )
        self.nino = Nino.objects.create(
            nombre="Nino tipo", apellido="Prueba",
            fecha_nacimiento="2024-01-01", sexo=Nino.Sexo.MASCULINO,
            localidad=self.localidad, madre=self.madre
        )
        self.tipo = TipoVacuna.objects.create(
            nombre="Tipo inicial", edad_recomendada_meses=0
        )
        self.tipo2 = TipoVacuna.objects.create(
            nombre="Tipo secundario", edad_recomendada_meses=2
        )
        self.supervisor = Usuario.objects.create_user(
            username="supervisor_tipo", password="PruebaLocal123!",
            rol=Usuario.Rol.SUPERVISOR
        )
        self.usuario_personal = Usuario.objects.create_user(
            username="personal_tipo", password="PruebaLocal123!",
            rol=Usuario.Rol.PERSONAL_SALUD, personal=self.personal
        )
        self.usuario_familiar = Usuario.objects.create_user(
            username="familiar_tipo", password="PruebaLocal123!",
            rol=Usuario.Rol.FAMILIAR, madre=self.madre
        )

    def test_supervisor_puede_listar_tipos_de_vacuna(self):
        self.client.force_authenticate(user=self.supervisor)
        response = self.client.get('/api/tipovacunas/', format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), TipoVacuna.objects.count())

    def test_personal_puede_listar_tipos_de_vacuna(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.get('/api/tipovacunas/', format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), TipoVacuna.objects.count())

    def test_familiar_no_puede_listar_tipos_de_vacuna(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        response = self.client.get('/api/tipovacunas/', format='json')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_supervisor_puede_crear_tipo_de_vacuna(self):
        self.client.force_authenticate(user=self.supervisor)
        response = self.client.post(
            '/api/tipovacunas/',
            {'nombre': 'Tipo nuevo', 'edad_recomendada_meses': 6},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(TipoVacuna.objects.filter(nombre='Tipo nuevo').exists())

    def test_personal_puede_crear_tipo_de_vacuna(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.post(
            '/api/tipovacunas/',
            {'nombre': 'Tipo personal', 'edad_recomendada_meses': 12},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_familiar_no_puede_crear_tipo_de_vacuna(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        response = self.client.post(
            '/api/tipovacunas/',
            {'nombre': 'Tipo familiar', 'edad_recomendada_meses': 12},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_personal_puede_actualizar_tipo_de_vacuna(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.patch(
            f'/api/tipovacunas/{self.tipo.id}/',
            {'nombre': 'Tipo actualizado'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.tipo.refresh_from_db()
        self.assertEqual(self.tipo.nombre, 'Tipo actualizado')

    def test_personal_puede_eliminar_tipo_de_vacuna(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.delete(f'/api/tipovacunas/{self.tipo2.id}/')

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_familiar_no_puede_actualizar_ni_eliminar_tipo_de_vacuna(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        response = self.client.patch(
            f'/api/tipovacunas/{self.tipo.id}/',
            {'nombre': 'No permitido'},
            format='json'
        )
        response2 = self.client.delete(f'/api/tipovacunas/{self.tipo.id}/')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(response2.status_code, status.HTTP_403_FORBIDDEN)

class PersonalSaludTests(APITestCase):
    def setUp(self):
        self.localidad = Localidad.objects.create(
            nombre="Localidad personal uno", municipio="Flores", departamento="Petén"
        )
        self.localidad2 = Localidad.objects.create(
            nombre="Localidad personal dos", municipio="Poptún", departamento="Petén"
        )
        self.personal = PersonalSalud.objects.create(
            nombre="Personal uno", profesion=PersonalSalud.Profesion.MEDICO,
            localidad=self.localidad
        )
        self.personal2 = PersonalSalud.objects.create(
            nombre="Personal dos", profesion=PersonalSalud.Profesion.ENFERMERO,
            localidad=self.localidad2
        )
        self.personal3 = PersonalSalud.objects.create(
            nombre="Personal tres", profesion=PersonalSalud.Profesion.ENFERMERO,
            localidad=self.localidad
        )
        self.madre = Madre.objects.create(
            nombre="Madre personal", cui="3000000000001",
            fecha_nacimiento="1990-01-01", localidad=self.localidad
        )
        self.supervisor = Usuario.objects.create_user(
            username="supervisor_personal", password="PruebaLocal123!",
            rol=Usuario.Rol.SUPERVISOR
        )
        self.usuario_personal = Usuario.objects.create_user(
            username="personal_personal", password="PruebaLocal123!",
            rol=Usuario.Rol.PERSONAL_SALUD, personal=self.personal
        )
        self.usuario_familiar = Usuario.objects.create_user(
            username="familiar_personal", password="PruebaLocal123!",
            rol=Usuario.Rol.FAMILIAR, madre=self.madre
        )

    def test_supervisor_puede_listar_todo_el_personal(self):
        self.client.force_authenticate(user=self.supervisor)
        response = self.client.get('/api/personalsalud/', format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), PersonalSalud.objects.count())

    def test_personal_solo_lista_personal_de_su_localidad(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.get('/api/personalsalud/', format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        self.assertTrue(all(
            item['localidad'] == self.localidad.id for item in response.data
        ))
        self.assertNotIn(
            self.personal2.id,
            [item['id'] for item in response.data]
        )

    def test_personal_no_puede_consultar_personal_de_otra_localidad(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.get(
            f'/api/personalsalud/{self.personal2.id}/', format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_familiar_no_puede_listar_personal(self):
        self.client.force_authenticate(user=self.usuario_familiar)
        response = self.client.get('/api/personalsalud/', format='json')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_personal_no_puede_crear_actualizar_ni_eliminar_personal(self):
        self.client.force_authenticate(user=self.usuario_personal)
        response = self.client.post(
            '/api/personalsalud/',
            {
                'nombre': 'Nuevo personal',
                'profesion': PersonalSalud.Profesion.MEDICO,
                'localidad': self.localidad.id,
            },
            format='json'
        )
        response2 = self.client.patch(
            f'/api/personalsalud/{self.personal.id}/',
            {'nombre': 'Nombre modificado'},
            format='json'
        )
        response3 = self.client.delete(f'/api/personalsalud/{self.personal3.id}/')

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(response2.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(response3.status_code, status.HTTP_403_FORBIDDEN)

    def test_supervisor_puede_crear_personal(self):
        self.client.force_authenticate(user=self.supervisor)
        response = self.client.post(
            '/api/personalsalud/',
            {
                'nombre': 'Personal nuevo',
                'profesion': PersonalSalud.Profesion.MEDICO,
                'localidad': self.localidad2.id,
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(PersonalSalud.objects.filter(nombre='Personal nuevo').exists())