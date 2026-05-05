import Express from "express";
import { Sequelize, DataTypes } from "sequelize";

const banco = new Sequelize('banco1', 'postgres', 'postgres', {
    host: 'localhost',
    port: 5432, 
    dialect: 'postgres',
    define: {
        timestamps: false,
        freezeTableName: true
    }
});

const TipoHospedagem = banco.define('tipo_hospedagem', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    descricao: { type: DataTypes.STRING, allowNull: false },
    valor_diaria: { type: DataTypes.FLOAT, allowNull: false }
});

const Reserva = banco.define('reserva', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nome_pet: { type: DataTypes.STRING, allowNull: false },
    nome_dono: { type: DataTypes.STRING, allowNull: false },
    data_entrada: { type: DataTypes.DATEONLY, allowNull: false },
    data_saida: { type: DataTypes.DATEONLY, allowNull: false },
    total_diarias: { type: DataTypes.INTEGER },
    valor_total: { type: DataTypes.FLOAT },
    id_tipo_hospedagem: { type: DataTypes.INTEGER, references: { model: TipoHospedagem, key: 'id' } }
});

const api = Express();
api.use(Express.json());

api.post('/tipo-hospedagem', async (req, res) => {
    const dados = await TipoHospedagem.create(req.body);
    res.json(dados);
});

api.get('/tipo-hospedagem', async (req, res) => {
    const dados = await TipoHospedagem.findAll();
    res.json(dados);
});

api.get('/tipo-hospedagem/:id', async (req, res) => {
    const dados = await TipoHospedagem.findByPk(req.params.id);
    res.json(dados);
});

api.put('/tipo-hospedagem/:id', async (req, res) => {
    await TipoHospedagem.update(req.body, { where: { id: req.params.id } });
    const atualizado = await TipoHospedagem.findByPk(req.params.id);
    res.json(atualizado);
});

api.delete('/tipo-hospedagem/:id', async (req, res) => {
    await TipoHospedagem.destroy({ where: { id: req.params.id } });
    res.send("Excluído com sucesso");
});

api.post('/reserva', async (req, res) => {
    const { nome_pet, nome_dono, data_entrada, data_saida, id_tipo_hospedagem } = req.body;
    
    const tipo = await TipoHospedagem.findByPk(id_tipo_hospedagem);
    if (!tipo) return res.status(404).send("Tipo de hospedagem não encontrado");

    const d1 = new Date(data_entrada);
    const d2 = new Date(data_saida);
    const diferenca = d2 - d1;
    let total_diarias = Math.ceil(diferenca / (1000 * 60 * 60 * 24));
    
    if (total_diarias <= 0) total_diarias = 1;

    const valor_total = total_diarias * tipo.valor_diaria;

    const dados = await Reserva.create({
        nome_pet, nome_dono, data_entrada, data_saida,
        total_diarias, valor_total, id_tipo_hospedagem
    });
    res.json(dados);
});

api.get('/reserva', async (req, res) => {
    const dados = await Reserva.findAll();
    res.json(dados);
});

api.get('/reserva/:id', async (req, res) => {
    const dados = await Reserva.findByPk(req.params.id);
    res.json(dados);
});

api.put('/reserva/:id', async (req, res) => {
    await Reserva.update(req.body, { where: { id: req.params.id } });
    const atualizado = await Reserva.findByPk(req.params.id);
    res.json(atualizado);
});

api.delete('/reserva/:id', async (req, res) => {
    await Reserva.destroy({ where: { id: req.params.id } });
    res.send("Reserva removida");
});

banco.sync().then(() => {
    api.listen(3000, () => { console.log('Api Hotel Pet rodando...') });
});